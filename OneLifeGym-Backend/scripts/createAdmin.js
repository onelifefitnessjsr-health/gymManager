import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { parse } from "dotenv";
import mongoose from "mongoose";
import { createFirstAdmin, productionTarget, validAdminDetails, validAdminPassword } from "../services/adminSetup.js";

async function main() {
    const env = parse(readFileSync(new URL("../.env", import.meta.url)));
    const target = productionTarget(env);
    if (!target) {
        console.error("Setup stopped. Check production NODE_ENV, a remote MONGO_URI with an explicit database name and disabled local setup in backend .env.");
        process.exitCode = 1;
        return;
    }
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
        console.error("Run npm run create-admin from an interactive terminal.");
        process.exitCode = 1;
        return;
    }
    let hidden = false;
    const output = new Writable({
        write(chunk, encoding, done) {
            if (!hidden) process.stdout.write(chunk);
            done();
        },
    });
    const rl = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
    rl.on("SIGINT", () => { rl.close(); process.exitCode = 130; });
    const secret = async prompt => {
        process.stdout.write(prompt);
        hidden = true;
        try {
            return await rl.question("");
        } finally {
            hidden = false;
            process.stdout.write("\n");
        }
    };
    try {
        console.log(`Production database: ${target.host}/${target.db}`);
        const gym_name = (await rl.question("Gym name: ")).trim();
        const name = (await rl.question("Admin name: ")).trim();
        const email = (await rl.question("Admin email: ")).trim().toLowerCase();
        if (!validAdminDetails({ gym_name, name, email })) {
            console.error("Enter a gym name (1–50 characters), admin name (1–80) and valid email.");
            process.exitCode = 1;
            return;
        }
        const password = await secret("Password (hidden, 15+ characters, max 72 bytes): ");
        if (!validAdminPassword(password) || password !== await secret("Confirm password (hidden): ")) {
            console.error("Invalid or mismatched passwords. Nothing saved.");
            process.exitCode = 1;
            return;
        }
        const confirm = await rl.question(`Type ${target.db} to create the first production admin: `);
        if (confirm !== target.db) return console.log("Cancelled. Nothing saved.");
        rl.close();
        await mongoose.connect(env.MONGO_URI, { dbName: target.db, tls: true, serverSelectionTimeoutMS: 10000 });
        const id = await createFirstAdmin({ gym_name, name, email, password });
        if (!id) {
            console.error("An admin already exists. No account was created or changed.");
            process.exitCode = 1;
            return;
        }
        console.log(`Admin created. Set GYM_ID=${id} in the production backend environment.`);
    } finally {
        rl.close();
        await mongoose.disconnect();
    }
}

main().catch(() => {
    console.error("Setup failed. Check the backend .env, database connection and permissions before retrying.");
    process.exitCode = 1;
});
