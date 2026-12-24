import bcrypt from "bcrypt";
import Admin from "../models/admin.js";

export function productionTarget({ NODE_ENV, MONGO_URI, LOCAL_ADMIN_SETUP }) {
    if (NODE_ENV !== "production" || LOCAL_ADMIN_SETUP === "true") return null;
    try {
        const url = new URL(MONGO_URI);
        const db = url.pathname.slice(1);
        if (!["mongodb:", "mongodb+srv:"].includes(url.protocol)
            || !url.hostname || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/i.test(url.hostname)
            || [...url.searchParams].some(([key, value]) =>
                (/^(tls|ssl)$/i.test(key) && value.toLowerCase() === 'false') ||
                (/^(tlsInsecure|tlsAllowInvalidCertificates|tlsAllowInvalidHostnames)$/i.test(key) && value.toLowerCase() === 'true'))
            || !/^[\w-]+$/.test(db) || /^(admin|config|test|local)$/i.test(db)) return null;
        return { host: url.hostname, db };
    } catch {
        return null;
    }
}

export function validAdminPassword(password) {
    return typeof password === "string" && password.trim().length > 0
        && Array.from(password).length >= 15 && Buffer.byteLength(password) <= 72;
}

export function validAdminDetails({ name, gym_name, email }) {
    return [name, gym_name, email].every(v => typeof v === "string" && v.trim())
        && name.length <= 80 && gym_name.length <= 50 && email.length <= 254
        && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email);
}

export async function createFirstAdmin({ name, gym_name, email, password }) {
    if (!validAdminDetails({ name, gym_name, email }) || !validAdminPassword(password)) {
        throw new Error("Invalid admin details");
    }
    if (await Admin.exists({})) return null;
    const hash = await bcrypt.hash(password, 12);
    // Separate CLI processes must race on the same unique key, even for different emails.
    const setup = Admin.db.collection("admin_setup");
    const key = { _id: "first-admin" };
    const { adminId } = await setup.findOneAndUpdate(key,
        { $setOnInsert: { adminId: new Admin()._id } },
        { upsert: true, returnDocument: "after", includeResultMetadata: false });
    if (await Admin.exists({})) return null;
    try {
        const admin = await Admin.create({ _id: adminId, name, gym_name, email, password: hash });
        return admin._id.toString();
    } catch (error) {
        if (error.code === 11000) return null;
        throw error;
    }
}
