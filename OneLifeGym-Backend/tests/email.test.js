import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

Object.assign(process.env, {
    DOTENV_CONFIG_PATH: "tests/no-env", RESEND_API_KEY: "re_fake",
    OTP_EMAIL: "sender@example.invalid", MEMBER_PORTAL_ENABLED: "false",
});
const { sendApprovalEmail } = await import("../mails/approvalMsg.js");
const { sendPaymentMail } = await import("../mails/paymentMsg.js");
const { sendCode, sendInvitation } = await import("../utils/otp.js");
const email = "recipient@example.invalid";

function inbox(t, respond = () => Response.json({ id: randomUUID() })) {
    const messages = [];
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url, "https://api.resend.com/emails");
        assert.equal(options.method, "POST");
        assert.ok(options.signal);
        messages.push(JSON.parse(options.body));
        return respond();
    });
    return messages;
}

const payment = () => sendPaymentMail("A & B", 1234.5, new Date("2026-01-01"), 2,
    new Date("2026-02-02"), email, "<Test>");

test("approval and payment include safe membership details and no sign-in credentials", async t => {
    const messages = inbox(t);
    await sendApprovalEmail(email, "<Test>");
    await payment();
    assert.equal(messages.length, 2);
    for (const message of messages) {
        assert.match(message.from, /1 Life Fitness.*sender@example\.invalid/);
        assert.deepEqual([message.to].flat(), [email]);
        assert.match(message.html, /&lt;Test&gt;/);
        assert.doesNotMatch(message.html, /<Test>|password|user-login|undefined/i);
        assert.ok(message.text);
    }
    assert.match(messages[1].html, /A &amp; B/);
    for (const value of ["₹1234.5", "01/01/2026", "02/02/2026"]) {
        assert.ok(messages[1].html.includes(value));
        assert.ok(messages[1].text.includes(value));
    }
});

test("a rejection, network failure or missing message ID never counts as acceptance", async t => {
    const results = [
        () => Response.json({ statusCode: 403, message: "private details" }, { status: 403 }),
        () => { throw new Error("connection failed"); },
        () => Response.json({}),
    ];
    const messages = inbox(t, () => results.shift()());
    await assert.rejects(sendApprovalEmail(email, "Member"), { message: "Resend did not confirm acceptance (status 403)." });
    await assert.rejects(payment(), /did not confirm/);
    await assert.rejects(payment(), /did not confirm/);
    await assert.rejects(sendApprovalEmail("extra@example.invalid," + email, "Test"), /one recipient/);
    assert.equal(messages.length, 3);
});

test("verification mail includes the code in both bodies and keeps it out of the subject", async t => {
    const messages = inbox(t);
    const code = "123456";
    await sendCode(email, "password reset", code);
    assert.equal(messages.length, 1);
    assert.ok(messages[0].html.includes(code) && messages[0].text.includes(code));
    assert.ok(!messages[0].subject.includes(code));
});

test("manager invitation escapes names and directs staff to the sign-in page", async t => {
    const messages = inbox(t);
    await sendInvitation(email, "<Staff>", "Test & Gym", "Admin");
    assert.match(messages[0].html, /&lt;Staff&gt;/);
    assert.match(messages[0].html, /Test &amp; Gym/);
    assert.match(messages[0].html, /\/dashboardpanel/);
});
