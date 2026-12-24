import { readFileSync } from "node:fs";
import { parse } from "dotenv";

// Only the Resend simulator is supported. Never take a recipient from the CLI.
const { OTP_EMAIL, RESEND_API_KEY } = parse(readFileSync(new URL("../.env.example", import.meta.url)));
if (!OTP_EMAIL || !RESEND_API_KEY) throw new Error("Missing development email settings.");
Object.assign(process.env, {
  OTP_EMAIL, RESEND_API_KEY, RESEND_BASE_URL: "https://api.resend.com",
  DOTENV_CONFIG_PATH: ".env.example",
});
const { sendApprovalEmail } = await import("../mails/approvalMsg.js");
const { Resend } = await import("resend");
const { id } = await sendApprovalEmail("delivered+approval@resend.dev", "Test Member");
console.log("Resend accepted the approval email for its delivery simulator.");

const client = new Resend(RESEND_API_KEY);
for (let attempt = 0; attempt < 3; attempt++) {
  await new Promise(resolve => setTimeout(resolve, 1500));
  const { data, error } = await client.emails.get(id);
  if (error?.name === "restricted_api_key") {
    console.log("Sending-only key. Check the simulated delivery event in the Resend dashboard.");
    break;
  }
  if (data?.last_event === "delivered") {
    console.log("Resend confirmed simulated delivery.");
    break;
  }
  if (error || attempt === 2) {
    console.warn("Simulated delivery unconfirmed. Check the Resend dashboard before retrying.");
    process.exitCode = 1;
    break;
  }
}
