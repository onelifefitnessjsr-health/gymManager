import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Admin from "../models/admin.js";
import User from "../models/user.js";
import { createFirstAdmin, productionTarget, validAdminPassword } from "../services/adminSetup.js";

const dbName = "one_life_admin_test_" + randomBytes(10).toString("hex");
Object.assign(process.env, {
    NODE_ENV: "production", LOCAL_ADMIN_SETUP: "true", API_HOST: "localhost",
    MONGO_URI: "mongodb://127.0.0.1:27017/" + dbName, JWT_SECRET: randomBytes(32).toString("hex"),
    DOTENV_CONFIG_PATH: "tests/no-env", RESEND_API_KEY: "", OTP_EMAIL: "", MEMBER_PORTAL_ENABLED: "false",
});
const { default: auth } = await import("../routes/authRoutes.js");
const { default: Challenge } = await import("../models/otpChallenge.js");

test("production target requires an explicit remote database and no local setup", () => {
    const env = { NODE_ENV: "production", MONGO_URI: "mongodb+srv://cluster.example.invalid/gym" };
    assert.equal(productionTarget(env).db, "gym");
    for (const change of [{ NODE_ENV: "development" }, { LOCAL_ADMIN_SETUP: "true" },
        { MONGO_URI: process.env.MONGO_URI }, { MONGO_URI: "mongodb://example.invalid/" }]) {
        assert.equal(productionTarget({ ...env, ...change }), null);
    }
    assert.equal(validAdminPassword("a".repeat(14)), false);
    assert.equal(validAdminPassword("a".repeat(15)), true);
    assert.equal(validAdminPassword("a".repeat(73)), false);
});

async function start(t, router = auth) {
    const app = express();
    app.use(express.json(), router);
    const server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    t.after(() => server.close());
    return (path, body = {}) => fetch("http://127.0.0.1:" + server.address().port + path, {
        method: "POST", headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" }, body: JSON.stringify(body),
    });
}

test("production removes admin signup while retaining login, recovery and member registration", async t => {
    const post = await start(t);
    for (const path of ["/signup", "/verify-otp", "/local-admin", "/user-reset-password",
        "/user-reset-password-otp", "/user-change-password"]) {
        assert.equal((await post(path)).status, 404);
    }
    for (const path of ["/login", "/user-register", "/reset-password", "/reset-password/verify-otp", "/change-password"]) {
        assert.ok(auth.stack.some(layer => layer.route?.path === path && layer.route.methods.post));
    }
    assert.equal((await post("/change-password", { email: "admin@example.invalid", newPassword: "a".repeat(16) })).status, 401);
    assert.equal((await post("/reset-password", { email: "admin@example.invalid" })).status, 503);
});

test("first admin is unique, can log in, and needs a single-use reset proof", {
    skip: process.env.TEST_LOCAL_MONGO !== "true",
}, async t => {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    t.after(async () => {
        if (mongoose.connection.name === dbName && mongoose.connection.host === "127.0.0.1") {
            await mongoose.connection.dropDatabase();
        }
        await mongoose.disconnect();
    });
    const post = await start(t);
    const details = { name: "Tester", gym_name: "Test gym", email: "one@example.invalid", password: randomBytes(16).toString("hex") };
    const ids = await Promise.all([createFirstAdmin(details), createFirstAdmin({ ...details, email: "two@example.invalid" })]);
    assert.equal(ids.filter(Boolean).length, 1);
    assert.equal(await createFirstAdmin(details), null);
    assert.equal(await Admin.countDocuments(), 1);
    const admin = await Admin.findOne();
    assert.ok(await bcrypt.compare(details.password, admin.password));
    const email = admin.email;
    const login = password => post("/login", { data: email, password });
    const initial = await login(details.password);
    assert.equal(initial.status, 200);
    assert.equal((await Admin.findById(admin._id).select('+sessionIds')).sessionIds.length, 1);

    process.env.GYM_ID = String(admin._id);
    await Challenge.init();
    const localFetch = globalThis.fetch;
    const messages = [];
    Object.assign(process.env, { RESEND_API_KEY: "re_fake", OTP_EMAIL: "sender@example.invalid" });
    t.mock.method(globalThis, "fetch", async (url, options) => {
        if (url.startsWith("http://127.0.0.1:")) return localFetch(url, options);
        assert.equal(url, "https://api.resend.com/emails");
        messages.push(JSON.parse(options.body));
        if (messages.length === 1) return Response.json({ statusCode: 429 }, { status: 429 });
        return Response.json({ id: "test-message" });
    });
    const request = () => post("/reset-password", { email });
    const verify = code => post("/reset-password/verify-otp", { email, otp: code });
    const newPassword = randomBytes(16).toString("hex");
    const update = token => post("/change-password", { email, newPassword, resetToken: token });
    const latestCode = () => messages.at(-1).text.match(/\b\d{6}\b/)[0];
    const allowResend = () => Challenge.updateOne({}, { $set: { retryAfter: new Date(0) } });
    const expire = () => Challenge.updateOne({}, { $set: { expiresAt: new Date(0) } });
    const statuses = async requests => (await Promise.all(requests)).map(r => r.status).sort();

    await t.test("unknown addresses and other gyms receive no email", async () => {
        const other = await Admin.create({ ...details, email: "other@example.invalid", password: admin.password });
        for (const target of [other.email, "unknown@example.invalid"]) {
            assert.equal((await post("/reset-password", { email: target })).status, 200);
        }
        assert.equal(messages.length, 0);
    });
    await t.test("rejected delivery leaves a cooldown and no usable code", async () => {
        assert.equal((await request()).status, 503);
        assert.ok(!(await Challenge.exists({ codeHash: { $exists: true } })));
        assert.equal((await verify(latestCode())).status, 400);
        assert.equal((await request()).status, 200);
        assert.equal(messages.length, 1);
    });
    await t.test("parallel requests share one cooldown, with hashed codes and a TTL index", async () => {
        await allowResend();
        const before = Date.now();
        assert.deepEqual(await statuses([request(), request(), request()]), [200, 200, 200]);
        assert.equal(messages.length, 2);
        assert.deepEqual([messages.at(-1).to].flat(), [email]);
        assert.equal(await Challenge.countDocuments(), 1);
        const row = await Challenge.findOne().lean();
        assert.ok(+row.retryAfter >= before + 60000 && +row.retryAfter <= Date.now() + 60000);
        assert.ok(+row.expiresAt >= before + 300000 && +row.expiresAt <= Date.now() + 300000);
        assert.match(row.codeHash, /^[a-f0-9]{64}$/);
        assert.ok(!Object.values(row).includes(latestCode()));
        assert.ok((await Challenge.collection.indexes()).some(i => i.key.expiresAt && i.expireAfterSeconds === 0));
    });
    await t.test("five failed attempts lock the code even under concurrent verification", async () => {
        await Promise.all(Array.from({ length: 8 }, () => verify("000000")));
        assert.equal((await Challenge.findOne()).attempts, 5);
        assert.equal((await verify(latestCode())).status, 400);
    });
    await t.test("expired codes and proofs fail even before MongoDB removes the rows", async () => {
        await allowResend();
        await request();
        await expire();
        assert.equal((await verify(latestCode())).status, 400);
        await allowResend();
        await request();
        const { resetToken } = await (await verify(latestCode())).json();
        assert.ok(resetToken);
        const row = await Challenge.findOne().lean();
        assert.ok(row.tokenHash && row.tokenHash !== resetToken && !row.codeHash);
        await expire();
        assert.equal((await update(resetToken)).status, 401);
    });
    await t.test("a password change elsewhere invalidates a verified proof", async () => {
        await allowResend();
        await request();
        const { resetToken } = await (await verify(latestCode())).json();
        assert.ok(resetToken);
        await Admin.updateOne({ _id: admin._id }, { password: await bcrypt.hash(details.password, 4) });
        assert.equal((await update(resetToken)).status, 401);
    });
    await t.test("only one concurrent verification and password change can succeed", async () => {
        await allowResend();
        await request();
        const otp = latestCode();
        for (let i = 0; i < 4; i++) assert.equal((await verify("000000")).status, 400);
        const responses = await Promise.all([verify(otp), verify(otp)]);
        assert.deepEqual(responses.map(r => r.status).sort(), [200, 400]);
        const verified = responses.find(r => r.ok);
        assert.equal(verified.headers.get("cache-control"), "no-store");
        const { resetToken } = await verified.json();
        assert.ok(resetToken);
        assert.equal((await verify(otp)).status, 400);
        assert.equal((await update(randomBytes(32).toString("hex"))).status, 401);
        assert.equal((await post("/change-password", { email, resetToken, newPassword: "short" })).status, 400);
        assert.deepEqual(await statuses([update(resetToken), update(resetToken)]), [200, 401]);
        assert.equal((await update(resetToken)).status, 401);
    });
    assert.equal((await Admin.findById(admin._id).select('+sessionIds')).sessionIds?.length ?? 0, 0);
    assert.equal((await login(details.password)).status, 401);
    assert.equal((await login(newPassword)).status, 200);

    await t.test("member recovery stays scoped to the approved member and requires a separate proof", async t => {
        process.env.MEMBER_PORTAL_ENABLED = "true";
        t.after(() => { process.env.MEMBER_PORTAL_ENABLED = "false"; });
        const member = await User.create({ email, name: "Test", gym_id: admin._id, is_approved: true });
        const reset = resetToken => post("/user-change-password", { email, newPassword, resetToken });
        assert.equal((await reset()).status, 401);
        const before = messages.length;
        assert.equal((await post("/user-reset-password", { email })).status, 200);
        assert.equal(messages.length, before + 1);
        const { resetToken } = await (await post("/user-reset-password-otp", { email, otp: latestCode() })).json();
        assert.ok(resetToken);
        assert.equal((await update(resetToken)).status, 401);
        assert.equal((await reset(resetToken)).status, 200);
        assert.equal((await reset(resetToken)).status, 401);
        assert.equal((await User.findById(member._id)).password, undefined);
        assert.ok(await bcrypt.compare(newPassword, (await User.findById(member._id).select("+password")).password));
    });

    await t.test("local signup keeps the original details on throttled requests and consumes the code once", async t => {
        Object.assign(process.env, { NODE_ENV: "development", LOCAL_ADMIN_SETUP: "false" });
        t.after(() => Object.assign(process.env, { NODE_ENV: "production", LOCAL_ADMIN_SETUP: "true" }));
        const local = await start(t, (await import("../routes/authRoutes.js?local-test")).default);
        const signup = { ...details, email: "signup@example.invalid" };
        assert.equal((await local("/signup", signup)).status, 200);
        const input = { email: signup.email, inputOtp: latestCode() };
        assert.equal((await local("/signup", { ...signup, name: "Replaced" })).status, 429);
        assert.equal((await local("/verify-otp", input)).status, 200);
        assert.equal((await local("/verify-otp", input)).status, 400);
        assert.equal((await Admin.findOne({ email: signup.email })).name, signup.name);
        assert.equal(await Challenge.exists({ signup: { $exists: true } }), null);
    });
});
