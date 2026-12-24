import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

const db = 'olg_startup_test_' + randomUUID().replaceAll('-', '');
Object.assign(process.env, {
  NODE_ENV: 'development', API_HOST: '127.0.0.1', LOCAL_ADMIN_SETUP: 'true',
  DOTENV_CONFIG_PATH: 'tests/no-env', MONGO_URI: 'mongodb://127.0.0.1:27017/' + db,
  GYM_ID: '', JWT_SECRET: randomUUID(), CRON_SECRET: randomUUID(),
  FRONTEND_ORIGINS: 'http://localhost:5174', RESEND_API_KEY: '', OTP_EMAIL: '', MEMBER_PORTAL_ENABLED: 'false',
  WHATSAPP_NOTICES_ENABLED: 'false', INVOICE_WHATSAPP_ENABLED: 'false'
});
delete process.env.VERCEL;
const { default: app } = await import('../api/app.js');
const { default: Admin } = await import('../models/admin.js');
const { default: cron } = await import('../api/cron/subscriptionCron.js');

test('development entry uses the isolated database, first-run guard, browser origin and cron', {
  skip: process.env.TEST_LOCAL_MONGO !== 'true'
}, async t => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === db && mongoose.connection.host === '127.0.0.1') await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const origin = 'http://localhost:5173';
  const call = (path, body, headers = {}) => fetch('http://127.0.0.1:' + server.address().port + path, {
    method: body ? 'POST' : 'GET', body: JSON.stringify(body), headers: { origin, 'Content-Type': 'application/json', ...headers }
  });
  const setup = '/auth/local-admin';
  assert.equal((await call('/test/ping')).status, 200);
  assert.equal((await call('/member/get-members')).status, 401);
  assert.equal(mongoose.connection.name, db);
  assert.equal((await call(setup, undefined, { 'x-forwarded-for': '127.0.0.1' })).status, 404);
  assert.equal((await (await call(setup)).json()).available, true);
  assert.equal((await (await call(setup, undefined, { origin: 'http://localhost:5174' })).json()).available, true);
  assert.equal((await call(setup, undefined, { origin: 'http://localhost:5175' })).status, 403);
  const credentials = { name: 'Local fixture', gym_name: 'Local fixture', email: 'owner@example.invalid', password: randomUUID() };
  assert.equal((await call(setup, { ...credentials, password: 'a'.repeat(14) })).status, 400);
  const responses = await Promise.all([call(setup, credentials), call(setup, { ...credentials, email: 'second@example.invalid' })]);
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
  assert.equal(await Admin.countDocuments(), 1);
  assert.equal((await (await call(setup)).json()).available, false);
  const owner = await Admin.findOne();
  process.env.GYM_ID = owner.id;
  const login = await call('/auth/login', { data: owner.email, password: credentials.password });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await call('/auth/is-authenticated', undefined, { cookie })).status, 200);
  const form = new FormData();
  for (const [key, value] of Object.entries({ name: 'New fixture', address: 'Local address', gender: 'Other' })) form.set(key, value);
  const registration = await fetch('http://127.0.0.1:' + server.address().port + '/auth/user-register', {
    method: 'POST', headers: { origin }, body: form
  });
  assert.equal(registration.status, 201);
  const queue = await call('/admin/pending-user-approvals?count=true', undefined, { cookie });
  assert.equal((await queue.json()).count, 1);
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json() { return this.code; } };
  assert.equal(await cron({ method: 'GET', headers: { authorization: 'Bearer ' + process.env.CRON_SECRET } }, res), 200);
});
