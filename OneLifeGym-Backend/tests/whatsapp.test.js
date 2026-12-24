import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { templates } from '../config/whatsappTemplates.js';
import { enabledFor, templateValues } from '../services/whatsappService.js';
import { today, DAY, dateLabel } from '../services/planTerms.js';
import { runSubscriptionJob } from '../jobs/subscriptionCron.js';
import { assign, withMember } from '../services/subscriptions.js';
import Admin from '../models/admin.js';
import User from '../models/user.js';
import Plan from '../models/plan.js';
import Invoice from '../models/invoice.js';
import Finance from '../models/finance.js';
import Subscription from '../models/subscription.js';
import Notice from '../models/whatsappNotice.js';

const db = 'olg_wa_test_' + randomUUID().replaceAll('-', '');
const gym = new mongoose.Types.ObjectId();
const ids = Object.fromEntries(Object.entries(templates).map(([key], index) => [key, String(101 + index)]));
Object.assign(process.env, {
  DOTENV_CONFIG_PATH: 'tests/no-env', MONGO_URI: 'mongodb://127.0.0.1:27017/' + db,
  GYM_ID: String(gym), INVOICE_WHATSAPP_ENABLED: 'true', WHATSAPP_NOTICES_ENABLED: 'true',
  WHATSAPP_ADMIN_NUMBER: '9000000001', INVOICE_PHONE_NUMBER_ID: '123', SMSTOKEN: 'synthetic',
  INVOICE_API_ORIGIN: 'https://example.invalid', CRON_SECRET: randomUUID(),
});
for (const [event, template] of Object.entries(templates)) process.env[template.env] = ids[event];

test('all template placeholders match the ordered values and both switches fail closed', () => {
  for (const [event, template] of Object.entries(templates)) {
    assert.deepEqual([...template.body.matchAll(/{{(\d+)}}/g)].map(m => Number(m[1])), template.fields.map((_, i) => i + 1));
    assert.equal(enabledFor(gym, event), true);
    assert.equal(enabledFor('another', event), false);
    const flag = template.document ? 'INVOICE_WHATSAPP_ENABLED' : 'WHATSAPP_NOTICES_ENABLED';
    process.env[flag] = 'false';
    assert.equal(enabledFor(gym, event), false);
    process.env[flag] = 'true';
  }
  assert.equal(templateValues('reminder', { member: 'A|B', plan: 'Yoga\n& Weights', end: 'tomorrow' }), 'A B|Yoga & Weights|tomorrow');
});

test('cron rejects anonymous, misconfigured and non-GET calls before database access', async () => {
  const { default: handler } = await import('../api/cron/subscriptionCron.js');
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json() { return this.code; } };
  assert.equal(await handler({ method: 'POST' }, res), 405);
  assert.equal(await handler({ method: 'GET', headers: {} }, res), 401);
  delete process.env.CRON_SECRET;
  assert.equal(await handler({ method: 'GET', headers: { authorization: 'Bearer undefined' } }, res), 401);
});

test('WhatsApp membership lifecycle in an isolated gym', { skip: process.env.TEST_LOCAL_MONGO !== 'true' }, async t => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({ url, options, ...JSON.parse(options.body) });
    return Response.json({ return: true, request_id: 'test-' + requests.length });
  });
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
  t.after(async () => {
    if (mongoose.connection.name === db && mongoose.connection.host === '127.0.0.1') await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await Admin.create({ _id: gym, name: 'Tester', gym_name: 'Example', email: 'test@example.invalid', password: randomUUID() });
  const plan = await Plan.create({ gym_id: gym, name: 'Test plan', nameKey: 'test plan', duration: 10, unit: 'days', price: 400, status: 'active', public: true });
  const input = { planId: plan.id, version: plan.version, paymentMethod: 'upi' };
  const phone = '9000000002';
  const pending = await User.create({ gym_id: gym, name: 'Sample', phone_number: phone, whatsappOptIn: true });
  const events = () => requests.map(r => r.message_id).sort();
  const next = days => new Date(+today() + days * DAY);
  const save = (user, data, first, role = 'admin') => withMember({ _id: user._id, gym_id: gym, is_approved: !first },
    m => assign(m, { ...input, ...data }, role, { approval: first }));

  await t.test('pending registration stays silent, then approved payment sends one PDF and one admin text', async () => {
    assert.equal(requests.length, 0);
    const sub = await save(pending, { registrationFee: 40, discount: 10 }, true);
    assert.deepEqual(events(), [ids.welcome, ids.adminWelcome].sort());
    const receipt = requests.find(r => r.numbers === phone);
    const alert = requests.find(r => r.numbers === process.env.WHATSAPP_ADMIN_NUMBER);
    assert.equal(receipt.variables_values.split('|')[2], '430.00');
    assert.match(receipt.media_url, /^https:\/\/example\.invalid\/finance\/invoice-media\/[a-f0-9]{64}\.pdf$/);
    assert.match(receipt.document_filename, /\.pdf$/);
    assert.equal(alert.media_url, undefined);
    assert.equal(alert.document_filename, undefined);
    assert.match(alert.variables_values, /^Sample\|1\|Test plan\|430\.00\|.* IST\|/);
    assert.equal((await Invoice.findById(sub._id)).delivery, 'Accepted');
    assert.equal(await Finance.countDocuments(), 1);
    for (const r of requests) {
      assert.equal(r.url, 'https://www.fast2sms.com/dev/whatsapp');
      assert.equal(r.options.method, 'POST');
      assert.equal(r.options.headers.authorization, 'synthetic');
    }
  });

  await t.test('a prepaid renewal has its own document and suppresses obsolete expiry notices', async () => {
    requests.length = 0;
    await save(pending, { start_date: dateLabel(next(10)) }, false);
    assert.deepEqual(events(), [ids.renewed, ids.adminRenewed].sort());
    assert.equal(requests.filter(r => r.media_url).length, 1);
    assert.equal(requests.find(r => r.media_url).numbers, phone);
    requests.length = 0;
    await runSubscriptionJob(next(6));
    await runSubscriptionJob(next(10));
    assert.equal(requests.length, 0);
  });

  await t.test('three days before and day after expiry notify each audience once across overlapping jobs', async () => {
    requests.length = 0;
    const last = await Subscription.findOne({ user: pending._id }).sort({ end_date: -1 });
    await Subscription.create({ ...last.toObject(), _id: new mongoose.Types.ObjectId(), gym_id: new mongoose.Types.ObjectId() });
    await runSubscriptionJob(next(15));
    assert.equal(requests.length, 0);
    await Promise.all([runSubscriptionJob(next(16)), runSubscriptionJob(next(16))]);
    assert.deepEqual(events(), [ids.reminder, ids.adminReminder].sort());
    await runSubscriptionJob(next(17));
    await runSubscriptionJob(next(19));
    assert.equal(requests.length, 2);
    requests.length = 0;
    await Promise.all([runSubscriptionJob(next(20)), runSubscriptionJob(next(20))]);
    assert.deepEqual(events(), [ids.expired, ids.adminExpired].sort());
    assert.equal(requests.find(r => r.message_id === ids.adminExpired).numbers, process.env.WHATSAPP_ADMIN_NUMBER);
    assert.equal(requests.find(r => r.message_id === ids.expired).numbers, phone);
    assert.ok(requests.every(r => !r.media_url));
    assert.equal((await Subscription.findById(last._id)).status, 'Expired');
    assert.equal(await Notice.countDocuments({ gym, status: 'Accepted' }), 6);
  });

  await t.test('manager cannot grant consent and admin receives a text even without a member mobile', async () => {
    requests.length = 0;
    const member = await User.create({ gym_id: gym, name: 'No permission', phone_number: '9000000003' });
    await save(member, { whatsappConsent: 'yes', invoiceConsent: 'yes' }, true, 'manager');
    assert.equal((await User.findById(member._id)).whatsappOptIn, false);
    const noPhone = await User.create({ gym_id: gym, name: 'No mobile' });
    await save(noPhone, {}, true);
    await runSubscriptionJob(next(6));
    assert.deepEqual(events(), [ids.adminWelcome, ids.adminWelcome, ids.adminReminder, ids.adminReminder].sort());
    assert.ok(requests.every(r => r.numbers === process.env.WHATSAPP_ADMIN_NUMBER && !r.media_url));
  });
  await t.test('zero-value terms never generate a paid invoice', async () => {
    requests.length = 0;
    const member = await User.create({ gym_id: gym, name: 'No charge', phone_number: '9000000004' });
    const sub = await save(member, { discount: 400, whatsappConsent: 'yes' }, true);
    assert.deepEqual(events(), [ids.noCharge, ids.adminWelcome].sort());
    assert.equal(await Invoice.findById(sub._id), null);
    assert.ok(requests.every(r => !r.media_url));
  });
  await t.test('pre-consented manager approval survives provider failure and no uncertain sends are repeated', async t => {
    const attempts = [];
    t.mock.method(globalThis, 'fetch', async (_url, options) => {
      const payload = JSON.parse(options.body);
      attempts.push(payload);
      if (payload.media_url) return Response.json({ return: false }, { status: 400 });
      throw new Error('timeout');
    });
    const member = await User.create({ gym_id: gym, name: 'Sample', phone_number: '9000000005', whatsappOptIn: true });
    const sub = await save(member, {}, true, 'manager');
    assert.equal((await Invoice.findById(sub._id)).delivery, 'Rejected');
    assert.equal((await Notice.findOne({ subscription: sub._id })).status, 'Unknown');
    assert.equal(await Finance.countDocuments({ subscription: sub._id }), 1);
    assert.ok((await User.findById(member._id)).is_approved);
    const { afterPayment } = await import('../services/invoiceDelivery.js');
    await afterPayment(gym, sub, 'manager', input, true);
    assert.equal(attempts.length, 2);
    assert.equal(attempts.filter(row => row.media_url).length, 1);
  });
});
