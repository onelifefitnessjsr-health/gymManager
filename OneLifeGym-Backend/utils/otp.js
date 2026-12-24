import { sendEmail, escapeHtml } from "../services/emailService.js";
import gymConfig from "../config/gym.config.js";

const supportSender = () => `"${gymConfig.appName} Support" <${process.env.OTP_EMAIL}>`;

export async function sendCode(email, purpose, code) {
    const title = `${gymConfig.appName} ${purpose}`;
    const instructions = "This code expires in five minutes. Do not share it with anyone. If you did not request it, ignore this email.";
    await sendEmail({
        from: supportSender(),
        to: email,
        subject: title,
        text: `${title}\n\nYour code is ${code}.\n\n${instructions}`,
        html: `<div style="max-width:480px;margin:auto;padding:24px;font:16px/1.5 Arial,sans-serif;color:#111827">
            <h1 style="font-size:22px">${escapeHtml(title)}</h1>
            <p>Enter this code to continue.</p>
            <p style="font-size:32px;font-weight:bold;letter-spacing:6px">${code}</p>
            <p>${instructions}</p>
        </div>`,
    });
}

export async function sendInvitation(email, name, gymName, adminName) {
    const signIn = `${gymConfig.websiteUrl}/dashboardpanel`;
    const instructions = "Ask your gym administrator for your password privately. Use your email address to sign in.";
    await sendEmail({
        from: supportSender(),
        to: email,
        subject: `Your ${gymConfig.appName} invitation`,
        text: `Hi ${name}, ${adminName} invited you to manage ${gymName}. ${instructions}\n${signIn}`,
        html: `<div style="max-width:480px;margin:auto;padding:24px;font:16px/1.5 Arial,sans-serif;color:#111827">
            <h1 style="font-size:22px">Manager invitation</h1>
            <p>Hi ${escapeHtml(name)},</p>
            <p>${escapeHtml(adminName)} invited you to manage <strong>${escapeHtml(gymName)}</strong>.</p>
            <p>${instructions}</p>
            <p><a href="${signIn}">Sign in to ${gymConfig.appName}</a></p>
        </div>`,
    });
}
