import { createHmac, randomBytes, randomInt, randomUUID } from "node:crypto";
import Challenge from "../models/otpChallenge.js";
import { sendCode } from "../utils/otp.js";

const minute = 60_000;
const lifetime = 5 * minute;
const subjects = {
    signup: "signup verification",
    admin: "password reset",
    member: "member password reset",
};

function digest(...parts) {
    if (!process.env.JWT_SECRET) throw new Error("OTP protection is not configured.");
    return createHmac("sha256", process.env.JWT_SECRET)
        .update(JSON.stringify(["one-life-otp-v1", ...parts])).digest("hex");
}

function challengeId({ purpose, email, account }) {
    return digest(purpose, email.trim().toLowerCase(), account?.gym_id, account?._id);
}

export async function issueCode(context, signup) {
    const { purpose, email, account } = context;
    const _id = challengeId(context);
    const generation = randomUUID();
    const now = Date.now();
    const retryAfter = new Date(now + minute);
    try {
        // A concurrent request or an active cooldown collides with the unique _id.
        await Challenge.updateOne({ _id, retryAfter: { $lte: new Date(now) } }, {
            $set: { generation, retryAfter, expiresAt: retryAfter, attempts: 0 },
            $unset: { codeHash: 1, tokenHash: 1, signup: 1 },
        }, { upsert: true });
    } catch (error) {
        if (error.code === 11000) return { rateLimited: true };
        throw error;
    }

    // A rejected message leaves only the cooldown. A late response cannot
    // activate an older request after its reservation was replaced.
    const code = String(randomInt(100000, 1000000));
    await sendCode(email, subjects[purpose], code);
    const result = await Challenge.updateOne({ _id, generation }, {
        $set: {
            codeHash: digest("code", _id, generation, account?.password, code),
            expiresAt: new Date(Date.now() + lifetime),
            ...(signup && { signup }),
        },
    });
    if (!result.modifiedCount) throw new Error("Verification request superseded.");
    return { rateLimited: false };
}

export async function verifyCode(context, code) {
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) return null;
    const _id = challengeId(context);
    const current = await Challenge.findById(_id).select("generation codeHash").lean();
    if (!current?.codeHash) return null;
    const { generation, codeHash } = current;
    const filter = { _id, generation, codeHash, attempts: { $lt: 5 }, expiresAt: { $gt: new Date() } };
    if (codeHash !== digest("code", _id, generation, context.account?.password, code)) {
        await Challenge.updateOne(filter, { $inc: { attempts: 1 } });
        return null;
    }

    // Only one verifier can exchange the code. Retain the original resend deadline.
    const resetToken = context.purpose === "signup" ? null : randomBytes(32).toString("hex");
    const previous = await Challenge.findOneAndUpdate(filter, {
        $unset: { codeHash: 1, signup: 1 },
        ...(resetToken && { $set: {
            tokenHash: digest("reset", _id, context.account.password, resetToken),
            expiresAt: new Date(Date.now() + lifetime),
        } }),
    }, { returnDocument: "before" }).select("signup").lean();
    if (!previous) return null;
    return resetToken ? { resetToken } : previous.signup;
}

export async function consumeResetToken(context, token) {
    const _id = challengeId(context);
    const tokenHash = digest("reset", _id, context.account.password, token);
    const result = await Challenge.updateOne({ _id, tokenHash, expiresAt: { $gt: new Date() } },
        { $unset: { tokenHash: 1 } });
    return result.modifiedCount === 1;
}
