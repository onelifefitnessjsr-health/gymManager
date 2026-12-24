import { escapeHtml, sendEmail } from "../services/emailService.js";
import gymConfig from "../config/gym.config.js";

export const sendPaymentMail = async (
    plan,
    amount,
    start_date,
    extra_days = 0,
    end_date,
    email,
    name
) => {
    // Format dates to Indian format (DD/MM/YYYY)
    const formatDate = (date) => {
        if (!date) return 'N/A';
        const d = new Date(date);
        const day = String(d.getUTCDate()).padStart(2, '0');
        const month = String(d.getUTCMonth() + 1).padStart(2, '0');
        const year = d.getUTCFullYear();
        return `${day}/${month}/${year}`;
    };

    const formattedStartDate = formatDate(start_date);
    const formattedEndDate = formatDate(end_date);

    const mailOptions = {
        from: `"${gymConfig.name}" <${process.env.OTP_EMAIL}>`,
        to: email,
        subject: `Your ${gymConfig.name} Subscription Details`,
        text: `Hi ${name}, your ${gymConfig.name} membership is confirmed. Plan: ${plan}. Paid: ₹${amount}. Valid from ${formattedStartDate} through ${formattedEndDate}, including ${extra_days} extra days.`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta name="color-scheme" content="light dark">
                <meta name="supported-color-schemes" content="light dark">
                <style>
                    body, table, td, p, a, h1, strong, span { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important; }
                    
                    /* Dark Mode Fixes */
                    @media (prefers-color-scheme: dark) {
                        .dark-text { color: #FFFFFF !important; }
                        .dark-subtext { color: #9CA3AF !important; }
                        .dark-card { background-color: #111827 !important; border-color: #374151 !important; }
                        .dark-svg-bg { fill: #374151 !important; }
                        .dark-svg-stroke { stroke: #FFFFFF !important; }
                        .dark-border { border-top-color: #374151 !important; }
                        body, .body-bg { background-color: #000000 !important; }
                    }
                </style>
            </head>
            <body class="body-bg" style="margin: 0; padding: 0; background-color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
                <table width="100%" cellpadding="0" cellspacing="0" class="body-bg" style="background-color: #FFFFFF;">
                    <tr>
                        <td align="center" style="padding: 60px 20px;">
                            <!-- Main Container -->
                            <table width="100%" cellpadding="0" cellspacing="0" class="body-bg" style="max-width: 640px; background-color: #FFFFFF; margin: 0 auto;">
                                <tr>
                                    <td style="padding: 0; text-align: left;">
                                        
                                        <!-- Status Icon (Success Checkmark in Circle) -->
                                        <div style="margin-bottom: 32px;">
                                            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle class="dark-svg-bg" cx="24" cy="24" r="24" fill="#F3F4F6"/>
                                                <path class="dark-svg-stroke" d="M16 24L21.3333 29.3333L32 18.6667" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                                            </svg>
                                        </div>

                                        <!-- Headline -->
                                        <h1 class="dark-text" style="margin: 0 0 16px 0; color: #111827; font-size: 36px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2;">
                                            Subscription Confirmed
                                        </h1>

                                        <!-- Supporting Text -->
                                        <p class="dark-subtext" style="margin: 0 0 16px 0; color: #6B7280; font-size: 16px; line-height: 1.6; font-weight: 400;">
                                            Hi <strong class="dark-text" style="color: #111827; font-weight: 500;">${escapeHtml(name)}</strong>, thank you for purchasing a membership at ${gymConfig.name}.
                                        </p>
                                        <p class="dark-subtext" style="margin: 0 0 48px 0; color: #6B7280; font-size: 16px; line-height: 1.6; font-weight: 400;">
                                            Here are your payment and membership details.
                                        </p>

                                        <!-- Subscription Details -->
                                        <p class="dark-text" style="margin: 0 0 16px 0; color: #111827; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">Plan Details</p>
                                        <table class="dark-card" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAFAFA; border: 1px solid #E5E7EB; border-radius: 12px; margin-bottom: 32px;">
                                            <tr>
                                                <td style="padding: 23px;">
                                                    <table width="100%" cellpadding="0" cellspacing="0">
                                                        <tr>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                                                                <p class="dark-subtext" style="margin: 0; color: #6B7280; font-size: 14px;">Membership Plan</p>
                                                            </td>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                                                                <p class="dark-text" style="margin: 0; color: #111827; font-size: 15px; font-weight: 500;">${escapeHtml(plan)}</p>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                                                                <p class="dark-subtext" style="margin: 0; color: #6B7280; font-size: 14px;">Amount Paid</p>
                                                            </td>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                                                                <p style="margin: 0; color: #10b981; font-size: 16px; font-weight: 600;">₹${amount}</p>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                                                                <p class="dark-subtext" style="margin: 0; color: #6B7280; font-size: 14px;">Start Date</p>
                                                            </td>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                                                                <p class="dark-text" style="margin: 0; color: #111827; font-size: 15px; font-weight: 500; font-variant-numeric: tabular-nums;">${formattedStartDate}</p>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                                                                <p class="dark-subtext" style="margin: 0; color: #6B7280; font-size: 14px;">Extra Days</p>
                                                            </td>
                                                            <td class="dark-border" style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                                                                <p class="dark-text" style="margin: 0; color: #111827; font-size: 15px; font-weight: 500;">${extra_days} Days</p>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style="padding: 12px 0 0 0;">
                                                                <p class="dark-subtext" style="margin: 0; color: #6B7280; font-size: 14px;">Expiry Date</p>
                                                            </td>
                                                            <td style="padding: 12px 0 0 0; text-align: right;">
                                                                <p class="dark-text" style="margin: 0; color: #111827; font-size: 15px; font-weight: 500; font-variant-numeric: tabular-nums;">${formattedEndDate}</p>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>



                                        <!-- Divider -->
                                        <hr class="dark-border" style="border: none; border-top: 1px solid #E5E7EB; margin: 0 0 24px 0;" />
                                        
                                        <!-- Terms & Conditions -->
                                        <p class="dark-subtext" style="margin: 0 0 32px 0; color: #6B7280; font-size: 14px; text-align: left; line-height: 1.5;">
                                            By using our services, you agree to our <a class="dark-text" href="${gymConfig.websiteUrl}/terms-and-conditions" style="color: #111827; text-decoration: underline; font-weight: 500;">Terms & Conditions</a>.
                                        </p>

                                        <!-- Support Section -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                                            <tr>
                                                <td style="text-align: left;">
                                                    <p class="dark-subtext" style="margin: 0; color: #6B7280; font-size: 14px; line-height: 1.5;">
                                                        Need help? <a class="dark-text" href="https://wa.me/${gymConfig.supportWhatsApp}?text=Hi,%0AI%20have%20a%20question%20regarding%20my%20membership%20account%20and%20would%20appreciate%20your%20assistance.%0AThank%20you." style="color: #111827; text-decoration: underline; font-weight: 500;">Contact our team.</a>
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>

                                        <!-- Minimal Footer -->
                                        <p class="dark-text" style="margin: 0; color: #111827; font-size: 14px; font-weight: 500;">
                                            ${gymConfig.name}
                                        </p>

                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `
    };

    return sendEmail(mailOptions);
};
