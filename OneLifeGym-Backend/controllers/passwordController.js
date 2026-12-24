import bcrypt from "bcrypt";
import Admin from "../models/admin.js";
import User from "../models/user.js";
import { validAdminPassword } from "../services/adminSetup.js";
import { issueCode, verifyCode, consumeResetToken } from "../services/otpChallenges.js";

function unavailable(res) {
    return res.status(503).json({ message: "Password recovery is unavailable. Please try again later." });
}

function recovery(purpose, Model, scope) {
    function withAccount(handler) {
        return async (req, res) => {
            res.set("Cache-Control", "no-store");
            const value = req.body?.email;
            const email = typeof value === "string" ? value.trim().toLowerCase() : "";
            if (email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
                return res.status(400).json({ message: "Enter a valid email." });
            }
            try {
                return await handler(req.body, res, async () => {
                    const filter = { email, ...scope() };
                    const account = await Model.findOne(filter).select("_id gym_id password").lean();
                    return { purpose, email, account, filter };
                });
            } catch {
                return unavailable(res);
            }
        };
    }

    const resetPassword = withAccount(async (_body, res, load) => {
        if (!process.env.RESEND_API_KEY || !process.env.OTP_EMAIL) return unavailable(res);
        const context = await load();
        if (context.account) await issueCode(context);
        return res.json({ success: true, message: "If registered, check your email for a code." });
    });

    const resetPswdOTP = withAccount(async ({ otp }, res, load) => {
        const context = await load();
        const proof = context.account && await verifyCode(context, otp);
        if (!proof) return res.status(400).json({ message: "Invalid or expired code. Request another code if needed." });
        return res.json({ success: true, resetToken: proof.resetToken });
    });

    const changePassword = withAccount(async ({ newPassword, resetToken }, res, load) => {
        const invalid = () => res.status(401).json({ message: "Verify a new code before resetting your password." });
        if (typeof resetToken !== "string" || !/^[a-f0-9]{64}$/.test(resetToken)) return invalid();
        if (purpose === "admin" && !validAdminPassword(newPassword)) {
            return res.status(400).json({ message: "Use at least 15 characters and at most 72 bytes." });
        }
        if (purpose === "member" && (typeof newPassword !== "string" || newPassword.length < 6 || Buffer.byteLength(newPassword) > 72)) {
            return res.status(400).json({ message: "Use at least 6 characters and at most 72 bytes." });
        }
        const context = await load();
        const { account, filter } = context;
        if (!account || !await consumeResetToken(context, resetToken)) return invalid();
        const password = await bcrypt.hash(newPassword, 12);
        const result = await Model.updateOne({
            ...filter, _id: account._id, password: account.password ?? null,
        }, { $set: { password }, $unset: { sessionIds: 1 } });
        if (!result.modifiedCount) return invalid();
        return res.json({ success: true });
    });
    return { resetPassword, resetPswdOTP, changePassword };
}

export const adminRecovery = recovery("admin", Admin, () => {
    if (!/^[a-f0-9]{24}$/i.test(process.env.GYM_ID || "")) throw new Error("Gym not configured.");
    return { role: "admin", _id: process.env.GYM_ID };
});
export const memberRecovery = recovery("member", User, () => {
    if (!process.env.GYM_ID) throw new Error("Member recovery requires a gym.");
    return { gym_id: process.env.GYM_ID, is_approved: true, is_banned: false };
});
