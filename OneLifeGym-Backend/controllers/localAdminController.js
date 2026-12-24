import { createFirstAdmin, validAdminPassword } from "../services/adminSetup.js";
import Admin from "../models/admin.js";
import { allowedOrigins } from "../middleware/requestPolicy.js";

// Keep first-run setup separate from the email-verified signup flow.
export function localDevelopment(env) {
    return env.NODE_ENV === "development"
        && ["localhost", "127.0.0.1"].includes(env.API_HOST)
        && /^mongodb:\/\/(localhost|127\.0\.0\.1):\d+\/[\w-]+$/.test(env.MONGO_URI)
        && Boolean(env.JWT_SECRET) && !env.VERCEL;
}

export function localSetupEnabled(env) {
    return localDevelopment(env) && env.LOCAL_ADMIN_SETUP === "true";
}

export function requireLocalBrowser(req, res, next) {
    if (!localDevelopment(process.env)
        || !["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress)
        || !["localhost", "127.0.0.1"].includes(req.hostname)
        || !allowedOrigins(process.env).includes(req.get("origin"))
        || req.get("x-forwarded-for")) {
        return res.sendStatus(404);
    }
    res.set("Cache-Control", "no-store");
    next();
}

export async function setupStatus(req, res) {
    try {
        res.json({ available: !(await Admin.exists({})) });
    } catch {
        res.status(503).json({ message: "Could not check local setup." });
    }
}

export async function createLocalAdmin(req, res) {
    const { name, gym_name, email, password } = req.body || {};
    if (!req.is("application/json")
        || ![name, gym_name, email, password].every(v => typeof v === "string" && v.trim())
        || name.length > 80 || gym_name.length > 50 || email.length > 254
        || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)
        || !validAdminPassword(password)) {
        return res.status(400).json({ message: "Check your details. Use at least 15 characters and at most 72 bytes for the password." });
    }
    const closed = () => res.status(409).json({ message: "A local admin already exists. Sign in instead." });
    try {
        if (!await createFirstAdmin({ name, gym_name, email: email.trim().toLowerCase(), password })) return closed();
        return res.status(201).json({ success: true });
    } catch (error) {
        if (error.code === 11000) return closed();
        return res.status(500).json({ message: "Could not create the local admin." });
    }
}
