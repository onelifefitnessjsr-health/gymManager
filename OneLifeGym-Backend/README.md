# 1 Life Fitness – Backend

Node 20.19+ with Express and MongoDB (Mongoose 9). Emails through Resend, images on Cloudinary.

## Run

```
npm install
npm start        # local development → http://localhost:3000
```

`npm start` loads the private `.env.example` for local development. Use a local database and a separate development JWT secret. Reserve `.env` for deployment through the production handler. Never commit either file.

For `GET /plans/public` only, local development can omit `GYM_ID` when the loopback database has exactly one admin. For multiple gyms, set the intended gym ID explicitly. Production always requires `GYM_ID`. Only active plans marked public appear on the landing page.

## Request and session controls

The package entry and deployment handler are `api/app.js`. Direct development startup listens on loopback only. The production API requires a named remote MongoDB database with TLS, a lowercase 24-hex-character `GYM_ID`, and a separate random `JWT_SECRET` of at least 32 bytes. The admin creation command runs before the gym ID is available. Missing runtime configuration returns 503 on database-backed routes. Use a random `CRON_SECRET` of at least 32 characters for scheduled status updates.

The configured production site is allowed by default. `FRONTEND_ORIGINS` accepts comma-separated HTTPS origins without paths in production. Development accepts loopback origins only. Send an allowed Origin on cookie-authenticated writes. The API uses Secure, HttpOnly, SameSite=None cookies. Check cross-site cookie behavior on the actual frontend and API domains before release.

Cookies expire in five days. A session must match the account, role and gym. Each account keeps its 20 newest session identifiers in a private field. Signing out revokes that session and resetting a password revokes all sessions for the account. Cookies issued before this update require a fresh login. Manager creation and invitations require at least eight password characters and at most 72 UTF-8 bytes.

MongoDB stores keyed request counters with a TTL index. Each 15-minute window allows 60 sign-in submissions per source and 15 per identifier, 60 recovery or setup submissions per source, and 30 public registrations per source. A 429 response includes Retry-After. Verify the source address header on the deployed host. Profile uploads have multipart limits, signature checks and Cloudinary format restrictions.

Run `npm test` for the offline suite. With a local MongoDB server, set `TEST_LOCAL_MONGO=true` for disposable database tests. The access suite mounts the actual application with an isolated connector. The startup suite exercises the default local connector, first-run guard and authenticated cron handler. These tests do not need live provider credentials.

## Create the production admin

Use a separate database for each gym. In a trusted interactive terminal in the backend directory, run `npm run create-admin`. The command reads the backend `.env` directly, independently of the web server and development file. No running API or email account is needed for creation.

1. Set `NODE_ENV=production` and a remote `MONGO_URI` with an explicit gym database name in the private backend `.env`. Leave `LOCAL_ADMIN_SETUP` unset or false. Ensure the operator has access to that database and confirm the connection target with the owner.
2. Check the displayed host and database. Enter the gym name, admin name, owner's recovery email and a unique password twice. Password input is hidden. Use at least 15 characters and at most 72 UTF-8 bytes.
3. Type the exact database name at the final prompt to confirm. Any other answer cancels before connecting. The command refuses to overwrite an existing admin. The `admin_setup` collection keeps one non-secret first-admin ID so concurrent runs cannot create two admins. A retry uses that same ID.
4. Set the printed `GYM_ID` in the production backend environment, including the hosting provider's settings. The script never writes environment files. Configure a strong separate `JWT_SECRET` before login. If setup succeeded but the output was lost, retrieve the existing admin's `_id` from the correct database.

Production omits the admin signup, signup verification and local setup routes. The owner signs in at `/dashboardpanel`. **Forgot password?** uses MongoDB, Resend and a verified `OTP_EMAIL`. The six-digit code lasts five minutes, with five attempts per code. After verification, the owner has five minutes to submit a new password. Never send passwords, codes or reset tokens through support messages.

Run `npm test` for offline checks. Set `TEST_LOCAL_MONGO=true` for the integration test, which creates and removes a uniquely named database on 127.0.0.1:27017 and simulates email delivery. No emails are sent.

## Email

Set `RESEND_API_KEY` and a verified sender address in `OTP_EMAIL` in the backend only. A sending-only key is sufficient. The API waits up to eight seconds per email and requires a message ID before it counts a request as accepted. Inbox delivery can still fail after acceptance.

- Public registration creates a pending request. Approving it with a plan triggers separate approval and payment emails if the member supplied an email address. A failed email never reverses a payment. Check provider events before retrying any message. Never repeat the payment to resend email.
- Direct staff enrollment, renewals, standard manager creation and local first-admin setup do not send email. The admin-only invitation endpoint sends a sign-in link. Give the manager their password separately.
- The app limits requests to one per minute and expires codes after five minutes. Member sign-in and member recovery stay off by default.

MongoDB stores pending verifications in `otp_challenges`. Mongoose creates a TTL index on `expiresAt` with `expireAfterSeconds: 0`. Requests check expiry directly because deletion runs asynchronously. The app reserves a one-minute cooldown before sending and activates a code only after provider acceptance. A new request after the cooldown replaces the previous code or reset token. Verification and token use are atomic. Codes and tokens are stored as keyed digests using the backend `JWT_SECRET`. All instances must share the same secret. Changing it invalidates outstanding requests.

No account migration is needed. On rollout, request a fresh code for any reset or development signup started on the previous version. Run `npm test` with `TEST_LOCAL_MONGO=true` against local MongoDB for expiry, concurrency, rate limiting, verification and sign-in checks.


Use `node --test tests/email.test.js` for isolated checks with synthetic data. For a provider check, `node scripts/checkEmail.js` reads the private development settings and submits one sample approval to the [Resend delivery simulator](https://resend.com/docs/dashboard/emails/send-test-emails). This consumes one email from the provider quota. A sending-only key cannot retrieve events. Check the Resend dashboard for the simulated outcome. The script accepts no custom recipient and does not use MongoDB.

## 1 Life Fitness configuration and deployment

For first-time local setup, use `LOCAL_ADMIN_SETUP=true` in the private development file with a local MongoDB URI, localhost API host, development mode and a development JWT secret. Open http://localhost:5173/admin-signup to create the first local admin. Setup closes once an admin exists. Set the flag to false and restart to disable the endpoint. Standard email signup and password recovery still need MongoDB and email delivery.

1. **`config/gym.config.js`** – gym name, management-app name, website URL, support WhatsApp number,
   and allowed frontend sites (CORS). Everything gym-specific in
   the emails (OTP, approval, payment, manager invite) comes from here. WhatsApp template text and variable order are in `config/whatsappTemplates.js`.
2. **`.env`** – database, Resend, Cloudinary keys, `OTP_EMAIL` (sender address) and
   `GYM_ID` (the gym's Admin document id).
3. Use the dashboard **Plans** section for membership prices and durations. Public plans and member login use the configured `GYM_ID`. There is no default catalog or automatic legacy conversion.

## Membership operations

- Every catalog edit checks the current version and saves the preceding terms. Staff assignment uses the authenticated gym, active plan ID and version. Members keep the name, price, duration, discount, extra days and dates agreed at assignment. Archiving never removes subscriptions.
- Days are inclusive. India local dates are represented as UTC midnight day labels. Monthly terms use 30 days per month, so two months last 60 days and three last 90. Annual terms end the day before the anniversary, or on the last day of the target month when that anniversary does not exist. Existing subscriptions keep their stored dates. Overlapping periods are rejected.
- Managers have read-only expiry access and can add a missing photo for an approved, active member of their gym. The manager photo endpoints under `/member/photos` provide progress counts, name-only search and a first upload. Search returns up to five matches with mobile, date of birth and status for identity confirmation. Upload requires a ten-minute selection tied to that manager and profile version. Expiry responses exclude contact, identifier and payment fields. Enrollment, approval and renewal remain admin-only.
- Member sign-in, password recovery and the member portal API are off unless `MEMBER_PORTAL_ENABLED=true`. Public registration remains open. To allow sign-in in the browser, also set `VITE_MEMBER_PORTAL_ENABLED=true` in the frontend. Member sign-in still requires a mobile number and birth date when enabled.
- Staff and public onboarding require a name, gender and address. Mobile, email, birth date, gym time and photo are optional. Removed intake fields remain in existing records.
- Profile photos need valid Cloudinary credentials in the backend environment. If storage is unavailable, the forms show the photo error and let staff or applicants remove the photo to continue. The upload is attempted before creating the member or recording a payment.
- Import spreadsheet records before opening new member enrollment. Preserve `serial_no` as a string and flag missing IDs, duplicate IDs and numerically equivalent IDs with different leading zeros for review. After importing, call `syncMemberNumbers(gymId)` from `services/memberNumbers.js` before accepting new enrollments. It raises the gym counter to the largest imported number while retaining any higher number already issued. The first new membership gets the next number. Numbers are reserved atomically and may have gaps after failed enrollment. The spreadsheet import itself is a separate step.
- Payments link to a unique subscription. Standalone Mongo uses a member-level processing flag and compensating writes. If the process is killed mid-write, check the member, linked subscriptions and payments for consistency before clearing a stranded processing flag. Do not blindly replay a payment.
- Run `npm test` for unit checks. Set `TEST_LOCAL_MONGO=true` for integration tests against disposable loopback databases. No production credentials are required. Before upgrading a populated installation, back it up and reconcile duplicate serial and email keys. Roll back code and data together.
- Members can share a phone. An existing MongoDB unique phone index persists after changing the schema. Review the collection-wide impact before cutover. `prepareSharedPhones(User.collection)` in `scripts/sharedMemberPhones.js` only inspects indexes by default. Passing `{ apply: true }` as the second argument removes only the recognized legacy unique phone index. Never run this automatically. Reinstating uniqueness would require resolving shared numbers first.
- FitBoat memberships active at migration have one income entry each with the original transaction time and method. The paid total includes the registration fee once. Paytm is supported for historical display only. Periods imported as expired have no payment. No historical invoices were created. Admins can correct dates and renew through the usual flow.

## Folders

```
api/          app.js (Express app, CORS, routes; also the Vercel handler) + cron entry
config/       db, cloudinary, gym.config.js
controllers/  route handlers
routes/       Express routers
models/       Mongoose models
middleware/   auth, multer uploads
mails/        approval + payment emails
utils/        OTP emails, JWT helper
services/     OTP challenges, WhatsApp notifications
jobs/         subscription expiry cron
```

## Analytics

These GET endpoints are admin-only and scoped to the authenticated gym.

- `/finance/dashboard` returns active members and the current month’s summary. Payment methods are ranked by count of positive payments across the period. Zero-value assignments still count as subscriptions.
- `/finance/data` accepts `period` (current_month, last_month, last_6_months or last_year). Use `view=summary` for figures or `view=transactions&page=1` for 20 rows and `hasMore`. Omitting `view` returns the full summary and one page.
- `/member/get-birthdays` returns counts for all approved members by gender, preferred gym time and age, plus birthdays in the next 30 days including today. Age uses completed years on the Indian calendar day, falling back to stored age when needed. Birthday rows include days until the birthday, active status and a plan label. Open the member profile separately for personal details.

## Expenses

Admin-only `/finance/expenses` supports GET with month (YYYY-MM) and page (1-based, 50 rows), and POST with date (YYYY-MM-DD), name, optional description, amount in rupees and a unique requestId reused on retries. PUT and DELETE on `/finance/expenses/:id` require the current version. DELETE voids the entry. The gym comes from authentication. Dates use Indian calendar days, no future entries. Expenses are stored as integer paise. Finance data and summary preserve totalRevenue and add totalExpenses and netEarnings. No existing records require conversion.

## Membership invoices

PDFs use a monochrome 4-inch-wide receipt layout with variable height. The Code 128 barcode encodes the invoice number only. Previously issued invoices use the current layout when downloaded again, with their original billing data.

Positive new payments create a separate historical invoice. No backfill is performed. The subscription ID is the invoice key. A per-gym atomic counter uses the Indian financial year of issue. Failed writes may leave gaps. Never reset the counters. Back up invoices and invoicecounters with subscription data and retain both on rollback. Existing subscriptions without a new payment receive no document. Corrections and deletions preserve the original invoice. Review those manually before issuing any accounting adjustments. The document is an ordinary paid invoice without GST lines. Confirm tax status before release.

Admin history and PDFs are under /finance/invoices. The PDF is rendered on demand from the stored transaction and seller snapshot. Keep config/invoice-logo.png and the PDFKit and Noto dependencies in the backend build. Use the approved logo from the public site.

## Fast2SMS WhatsApp

Both switches default to off. Work locally with simulated delivery. No separate SMS fallback is sent. Keep all credentials, numbers and provider IDs in the private backend environment. The "local" comments describe development settings. LOCAL_ADMIN_SETUP only controls initial account creation. OTP_PSWD, SECRET and ADMIN_SECURITY_HASH are unused here.

For localhost, set `INVOICE_WHATSAPP_ENABLED=false` and `WHATSAPP_NOTICES_ENABLED=false` in the backend `.env.example` used by `npm start`. Apply the same settings to any shell overrides and restart the backend after a change. Staff can still save memberships and view or print invoices locally.

### Setup

1. Use Fast2SMS WhatsApp Manager to create English Utility templates with numbered placeholders from config/whatsappTemplates.js. Only the two invoice messages use a Document header. Supply a sample PDF with fictional member details for review. Use no footer or buttons. Meta decides the final category.
2. Run **node scripts/checkWhatsApp.js** from this folder for a read-only lookup with the development SMSTOKEN. With **--save**, it regenerates ../.local/whatsapp/fast2sms-settings.env with delivery off, the selected sender ID and exact approved Utility matches. Never use the generated file as permanent storage. It does not change app settings. Check the sender and template language, category, body and header before merging values into hosting settings. If there are multiple senders, set INVOICE_PHONE_NUMBER_ID to select one. Use Fast2SMS message IDs, not the long Meta template IDs.
3. Use a production GYM_ID, HTTPS origin for the actual backend, a separate admin recipient who has agreed to receive these alerts, and a random CRON_SECRET in the hosting environment. Hide invoice media paths from hosting logs. Use only the live owner's approved number. Do not infer this number from the public support contact.
4. After owner approval, enable each switch only when its templates are ready. Keep production separate from development. Run npm test with TEST_LOCAL_MONGO=true for the local notification suite. The test suite uses loopback databases and simulated provider responses.

| Backend setting | Purpose |
| --- | --- |
| SMSTOKEN | Fast2SMS API key used in the authorization header |
| GYM_ID | MongoDB admin ID of the gym allowed to send |
| INVOICE_PHONE_NUMBER_ID | Connected WhatsApp Business sender ID shared across all events |
| WHATSAPP_ADMIN_NUMBER | Ten-digit Indian recipient number for internal text alerts |
| INVOICE_API_ORIGIN | Public HTTPS backend origin only, without a path or trailing slash. Fast2SMS must be able to fetch the linked PDF |
| CRON_SECRET | Private random secret. Vercel sends a bearer header to the scheduled GET handler |
| INVOICE_WHATSAPP_ENABLED | Enables member PDF delivery when true |
| WHATSAPP_NOTICES_ENABLED | Enables text templates when true |
| INVOICE_MESSAGE_ID / RENEWAL_INVOICE_MESSAGE_ID | First membership / renewal with PDF |
| WA_ADMIN_ENROLLMENT_ID / WA_ADMIN_RENEWAL_ID | Admin enrollment / renewal without PDF |
| WA_MEMBER_REMINDER_ID / WA_MEMBER_EXPIRED_ID | Member three-day notice / expired |
| WA_ADMIN_REMINDER_ID / WA_ADMIN_EXPIRED_ID | Admin three-day notice / expired |
| WA_MEMBER_NO_CHARGE_ID | Optional member text for zero totals. No invoice is issued |

### Triggers and consent

Public registrations stay silent until approval and assignment of the first plan. With delivery enabled, successful direct enrollment and approval trigger one confirmation with an invoice for positive totals and an eligible recipient, plus a separate text-only alert to the admin when notices are enabled. Renewals have distinct wording. Payment notifications use the total after discounts and fees and the time of recording in India. Ordinary edits never resend. Invoices include the non-refundable payment note when rendered, including reprints.

Public registration offers optional WhatsApp consent for the supplied number. Admins can update it in Edit Member or at payment. Changing a phone clears the preference unless consent is explicitly reconfirmed for that number. Existing records have no automatic opt-in. A one-time invoice confirmation does not enroll anyone in future notices. Managers cannot grant consent, access finance or manually send invoices. A member's own recorded opt-in still applies when a manager approves them. Admin alerts work independently of member consent or a missing member number.

The Vercel cron calls /api/cron/subscriptionCron at 01:30 UTC (07:00 IST). The local web process does not run a scheduler. Membership dates are inclusive. Notify three calendar days before the last valid day and the morning after it. Suppress notices for terms already extended by a continuous renewal. No historical catch-up is performed. Check the scheduled job daily and rerun with authorization on the same gym day if needed. Switching off sends does not stop subscription status updates for the configured gym.

Invoices have a 30-minute, random media link. Never log or share it. Manual admin resends require fresh confirmation, invalidate older links and are limited to one attempt per minute. The original invoice and payment survive notification failures. The WhatsAppNotice collection records separate per-recipient event claims and provider request IDs for text messages. Invoices keep their own delivery metadata. Accepted means queued. Check Fast2SMS delivery reports before retrying unknown or interrupted requests. Only explicit 429 rejections are retried once automatically.

After subscription processing, the same daily job checks up to 25 pending invoice [delivery reports](https://docs.fast2sms.com/reference/fetch-reports-manually) with two concurrent lookups and a shared five-second provider budget. Unchecked invoices go first. Accepted and Sent remain pending. A failed lookup leaves the previous status intact for a later run. Delivered, Read and Failed end polling, so a later read may remain displayed as Delivered. The check never sends messages. Use the existing Resend action only after confirming consent and checking uncertain attempts.

See the [Fast2SMS template API](https://www.fast2sms.com/whatsapp-api-integration), [account lookup](https://docs.fast2sms.com/reference/get-waba-template-details) and [Vercel cron authentication](https://vercel.com/docs/cron-jobs/manage-cron-jobs).

## Staff accounts

GET /member/recent returns only the six most recent approved enrollments in the authenticated gym. Only a name, image and one relevant subscription are exposed. No query parameter can expand this window. New approvals store an optional enrolledAt timestamp. Older records use createdAt, so no migration is needed and older versions can ignore the new field.

POST /admin/managers requires an authenticated admin. It creates a manager in the authenticated gym with a name, email and password, without sending email. The separate invite-manager endpoint retains its invitation workflow. Managers sign in by email using the shared staff login.
