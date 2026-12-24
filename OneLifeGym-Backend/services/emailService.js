import "dotenv/config";
import { Resend } from "resend";

let client;

export function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export async function sendEmail(options) {
  if (!process.env.RESEND_API_KEY || !process.env.OTP_EMAIL) {
    throw new Error("Email delivery requires a Resend key and a verified sender.");
  }
  if (typeof options.to !== "string" || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(options.to)) {
    throw new Error("Email delivery requires one recipient.");
  }
  client ??= new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await client.emails.send(options, {
    signal: AbortSignal.timeout(8000), redirect: "error",
  });
  // Resend also resolves the promise for rejected requests and network errors.
  if (error || typeof data?.id !== "string" || !data.id.trim()) {
    const status = Number.isInteger(error?.statusCode) ? error.statusCode : "unknown";
    throw new Error(`Resend did not confirm acceptance (status ${status}).`);
  }
  return data;
}
