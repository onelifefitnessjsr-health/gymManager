import Admin from "../models/admin.js";
import bcrypt from "bcrypt";
import { startSession, endSession } from "../utils/token.js";
import { issueCode, verifyCode } from "../services/otpChallenges.js";
import { approvalsChanged } from '../services/approvalEvents.js';
import { currentUser } from '../middleware/auth.js';
import Manager from "../models/manager.js";
import User from '../models/user.js';
import { activePlan, check, failure, parseDay, DAY } from '../services/planTerms.js';
import { memberDetails, uploadMemberPhoto } from '../services/memberDetails.js';

// Unknown identifiers also incur one password check.
let dummyHash;
const unauthorized = res => res.status(401).json({ success: false, message: 'Invalid credentials' });

export async function login(req, res) {
    try {
        const { data, password } = req.body || {};
        if (typeof data !== 'string' || !data.trim() || data.length > 254 ||
            typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
            return res.status(400).json({ success: false, message: 'Check your login details.' });
        }
        const name = data.trim();
        const email = name.toLowerCase();
        const owner = await Admin.findOne({ role: 'admin', ...(req.gymId && { _id: req.gymId }),
            $or: [{ email }, { name }] });
        const staff = owner || await Manager.findOne({ role: 'manager', email,
            ...(req.gymId && { gym_id: req.gymId }) });
        if (!staff) {
            dummyHash ??= bcrypt.hash('unused-login-timing-placeholder', 11);
            await bcrypt.compare(password, await dummyHash);
            return unauthorized(res);
        }
        if (!await bcrypt.compare(password, staff.password)) return unauthorized(res);
        const gym = owner || await Admin.findOne({ _id: staff.gym_id, role: 'admin' }).select('gym_name');
        if (!gym || !await startSession(staff, owner ? 'admin' : 'manager', res)) return unauthorized(res);
        return res.json({ success: true, message: 'Login successful', user: {
            id: staff._id, name: staff.name, gym_name: gym.gym_name,
            email: staff.email, gym_id: gym._id, role: staff.role
        } });
    } catch {
        return res.status(503).json({ success: false, message: 'Login unavailable.' });
    }
}

export const signup = async (req, res) => {
    try {
        const { name, gym_name, email, password } = req.body || {};
        if (![name, gym_name, email, password].every(value => typeof value === "string" && value.trim())
            || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) || email.length > 254
            || name.length > 80 || gym_name.length > 50 || password.trim().length < 10 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({ success: false, message: "Check your gym name, admin name, email and password (10 characters minimum, maximum 72 bytes)." });
        }
        if (!process.env.RESEND_API_KEY || !process.env.OTP_EMAIL) {
            return res.status(503).json({ success: false, message: "Gym signup requires email verification. Email delivery is not configured." });
        }

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            return res.status(400).json({
                success: false,
                message: "Admin already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const signupData = {
            name,
            gym_name,
            password: hashedPassword,
        };

        const delivery = await issueCode({ email, purpose: "signup" }, signupData);
        if (delivery.rateLimited) {
            return res.status(429).json({
                success: false,
                message: "You can request a new OTP after 1 minute."
            });
        }


        return res.status(200).json({
            success: true,
            message: "OTP sent to email for verification"
        });

    } catch {
        return res.status(503).json({ success: false, message: "Could not send a verification code. Please try again later." });
    }
}


export const otpVerification = async (req, res) => {
    try {
        const { inputOtp, email } = req.body || {};
        const signup = typeof email === "string" && await verifyCode({ email, purpose: "signup" }, inputOtp);
        if (!signup) {
            return res.status(400).json({ success: false, message: "Invalid or expired code. Please try again." });
        }
        const newAdmin = await Admin.create({ ...signup, email: email.trim().toLowerCase() });
        if (!await startSession(newAdmin, 'admin', res)) return unauthorized(res);

        // Create payload to send to frontend
        const payload = {
            name: newAdmin.name,
            gym_name: newAdmin.gym_name,
            email: newAdmin.email,
            role: newAdmin.role
        }

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully",
            user: payload
        });

    } catch {
        return res.status(500).json({
            success: false,
            message: "An error occurred during OTP verification"
        });
    }
}


export async function isAuthenticated(req, res) {
    try {
        const user = await currentUser(req, true);
        if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' });
        return res.json({ success: true, message: 'Authenticated', user });
    } catch {
        return res.status(503).json({ success: false, message: 'Authentication unavailable.' });
    }
}

export async function logout(req, res) {
    try {
        await endSession(req, res);
        return res.json({ success: true, message: 'Logged out successfully' });
    } catch {
        return res.status(503).json({ success: false, message: 'Logout failed. Please retry.' });
    }
}

export async function userLogin(req, res) {
    try {
        const { phone, dob } = req.body || {};
        check(typeof phone === 'string' && /^\d{10}$/.test(phone) && typeof dob === 'string',
            'Enter a valid phone number and date of birth.');
        check(/^[a-f0-9]{24}$/i.test(process.env.GYM_ID || ''), 'Sign-in unavailable.', 503);
        const start = parseDay(dob.includes('/') ? dob.split('/').reverse().join('-') : dob);
        const user = await User.findOne({ gym_id: process.env.GYM_ID, phone_number: phone,
            dob: { $gte: start, $lt: new Date(+start + DAY) }, is_approved: true, is_banned: false });
        if (!user || !await startSession(user, 'user', res)) return unauthorized(res);
        return res.json({ success: true, message: 'Login successful', user: {
            name: user.name, email: user.email, userId: user._id, role: 'user', gym_id: user.gym_id
        } });
    } catch (error) { return failure(res, error); }
}

export const userRegister = async (req, res) => {
    try {
        check(!req.body.subscription_plan, 'Choose a current plan.');
        const gym_id = process.env.GYM_ID;
        check(/^[a-f0-9]{24}$/i.test(gym_id || ''), 'Registration is not configured.', 503);
        check(await Admin.exists({ _id: gym_id, role: 'admin' }), 'Registration is not configured.', 503);
        const details = memberDetails({ ...req.body, phone_number: req.body.phone }, { required: true });
        const newUserData = { ...details, gym_id,
            whatsappOptIn: !!details.phone_number && req.body.whatsappConsent === "yes" };
        const contact = Object.fromEntries(['phone_number', 'email']
            .filter(key => details[key]).map(key => [key, details[key]]));
        if (Object.keys(contact).length) {
            const exists = await User.exists({ gym_id, $or: Object.entries(contact).map(([key, value]) => ({ [key]: value })) });
            check(!exists, 'This mobile number or email is already registered.', 409);
        }
        if (req.body.planId) {
            const { _id, name, version, price, unit, duration } = await activePlan(gym_id, req.body, true);
            newUserData.requestedPlan = { planId: _id, plan: name, version, price, unit, duration };
        }
        if (req.file) newUserData.image = await uploadMemberPhoto(req.file, 7);
        await User.create(newUserData);
        approvalsChanged(gym_id);
        return res.status(201).json({ success: true, message: 'Registration submitted for approval.' });
    } catch (err) {
        return failure(res, err);
    }
};
