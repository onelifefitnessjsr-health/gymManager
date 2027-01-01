import test from 'node:test';
import { Writable } from 'node:stream';
import cloudinary from '../config/cloudinary.js';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import Admin from '../models/admin.js';
import Manager from '../models/manager.js';
import User from '../models/user.js';
import Plan from '../models/plan.js';
import Subscription from '../models/subscription.js';
import gym from '../config/gym.config.js';
import { allowedOrigins } from '../middleware/requestPolicy.js';
import { numericField, today, DAY } from '../services/planTerms.js';
import { uploadMemberPhoto } from '../services/memberDetails.js';

const db = 'olg_access_test_' + randomUUID().replaceAll('-', '');
const ownerId = new mongoose.Types.ObjectId();
Object.assign(process.env, {
  NODE_ENV: 'production', DOTENV_CONFIG_PATH: 'tests/no-env', JWT_SECRET: randomUUID(),
  GYM_ID: String(ownerId), FRONTEND_ORIGINS: '', LOCAL_ADMIN_SETUP: 'false',
  MONGO_URI: 'mongodb://127.0.0.1:27017/' + db, MEMBER_PORTAL_ENABLED: 'false',
  RESEND_API_KEY: '', OTP_EMAIL: '', INVOICE_WHATSAPP_ENABLED: 'false', WHATSAPP_NOTICES_ENABLED: 'false'
});
const { createApp } = await import('../api/app.js');
const { runtimeDatabase } = await import('../config/db.js');
const origin = gym.websiteUrl;

async function listen(t, connect) {
  const server = createApp(connect).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  return (path, options = {}) => fetch('http://127.0.0.1:' + server.address().port + path, options);
}

test('production configuration rejects missing gym, weak secret, unsafe database and loopback origins', () => {
  const prod = { ...process.env, MONGO_URI: 'mongodb+srv://cluster.example.invalid/gym' };
  assert.equal(runtimeDatabase(prod), 'gym');
  for (const change of [{ GYM_ID: '' }, { JWT_SECRET: 'short' }, { MONGO_URI: process.env.MONGO_URI },
    { MONGO_URI: prod.MONGO_URI + '?tlsInsecure=true' }, { MONGO_URI: 'mongodb+srv://cluster.example.invalid/' }]) {
    assert.throws(() => runtimeDatabase({ ...prod, ...change }));
  }
  const extra = 'https://preview.example.invalid';
  assert.deepEqual(allowedOrigins({ ...prod, FRONTEND_ORIGINS: extra + ',*,null,http://localhost:5173,https://127.0.0.1' }),
    [origin, extra]);
  assert.throws(() => runtimeDatabase({ ...prod, NODE_ENV: 'development' }));
});

test('HTTP policy checks preflights, cookies, payload limits, errors and outages before dispatch', async t => {
  let calls = 0;
  const request = await listen(t, async () => { calls++; throw new Error('private database error'); });
  const ping = await request('/test/ping');
  assert.equal(ping.status, 200);
  assert.equal(ping.headers.has('x-powered-by'), false);
  assert.match(ping.headers.get('cache-control'), /no-store/);
  const preflight = await request('/auth/login', { method: 'OPTIONS', headers: { origin, 'Access-Control-Request-Method': 'POST' } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
  for (const headers of [{ origin: 'null' }, { origin: 'http://localhost:5173' }, { origin: 'https://other.invalid' },
    { cookie: 'ZM_Cookie=synthetic' }]) {
    assert.equal((await request('/auth/logout', { method: 'POST', headers })).status, 403);
  }
  for (const [body, code] of [['[1]', 400], ['{"private":', 400], [JSON.stringify({ data: 'a'.repeat(70000) }), 413]]) {
    const response = await request('/auth/login', { method: 'POST', body, headers: { origin, 'Content-Type': 'application/json' } });
    assert.equal(response.status, code);
    assert.doesNotMatch(await response.text(), /private|SyntaxError| at /);
  }
  assert.equal(calls, 0);
  const offline = await request('/member/recent');
  assert.equal(offline.status, 503);
  assert.doesNotMatch(await offline.text(), /private/);
  assert.equal(calls, 1);
});

test('typed numeric fields and photos reject malformed inputs before storage', async () => {
  for (const value of [false, true, {}, [], [1], '0x10', '1e6', null]) assert.throws(() => numericField(value));
  for (const mimetype of ['image/png', 'image/svg+xml', 'text/plain']) {
    const buffer = Buffer.from('synthetic non-photo data');
    await assert.rejects(uploadMemberPhoto({ buffer, mimetype, size: buffer.length }, 3),
      error => error.httpStatus === 400 && error.field === 'image');
  }
});

test('mounted application enforces account, gym and role boundaries', {
  skip: process.env.TEST_LOCAL_MONGO !== 'true'
}, async t => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
  t.after(async () => {
    if (mongoose.connection.name === db && mongoose.connection.host === '127.0.0.1') await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const request = await listen(t, async () => {});
  const password = randomUUID();
  const hash = await bcrypt.hash(password, 4);
  const owner = await Admin.create({ _id: ownerId, name: 'Owner', gym_name: 'Fixture', email: 'one@example.invalid', password: hash });
  const other = await Admin.create({ name: 'Other', gym_name: 'Other', email: 'other@example.invalid', password: hash });
  const staff = await Manager.create({ name: 'Staff', email: 'staff@example.invalid', gym_id: ownerId, password: hash });
  async function call(cookie, method, path, body = undefined, expected = 200) {
    const response = await request(path, { method, headers: { origin, 'Content-Type': 'application/json', ...(cookie && { cookie }) },
      body: body === undefined ? undefined : JSON.stringify(body) });
    assert.equal(response.status, expected, method + ' ' + path + ' returned ' + response.status);
    return response;
  }
  async function login(data) {
    const res = await call('', 'POST', '/auth/login', { data, password });
    const cookie = res.headers.get('set-cookie');
    for (const flag of ['Secure', 'HttpOnly', 'SameSite=None']) assert.ok(cookie.includes(flag));
    return cookie.split(';')[0];
  }
  const admin = await login('Owner');
  const manager = await login(staff.email);
  const id = String(new mongoose.Types.ObjectId());
  await t.test('anonymous and manager access uses the mounted guards on all restricted routes', async () => {
    const restricted = [
      ['PUT','/admin/update-gym-name'], ['POST','/admin/managers'], ['POST','/admin/invite-manager'],
      ['GET','/admin/pending-user-approvals'], ['GET','/admin/pending-events'],
      ['POST','/admin/approve-user/' + id], ['POST','/admin/reject-user/' + id], ['POST','/dashboard/add-field'],
      ['POST','/member/add'], ['GET','/member/recent'], ['GET','/member/get-members'],
      ['GET','/member/search'], ['GET','/member/get-birthdays'],
      ['GET','/member/' + id], ['PUT','/member/' + id],
      ['POST','/member/' + id + '/subscription'], ['GET','/member/' + id + '/subscriptions'],
      ['DELETE','/member/subscription/' + id], ['PUT','/member/subscription/' + id],
      ['GET','/plans'], ['POST','/plans'], ['PUT','/plans/' + id],
      ['GET','/finance/invoices'], ['GET','/finance/invoices/options'], ['GET','/finance/invoices/' + id + '/pdf'],
      ['POST','/finance/invoices/' + id + '/send'], ['GET','/finance/dashboard'], ['GET','/finance/data'],
      ['GET','/finance/summary'], ['GET','/finance/expenses'], ['POST','/finance/expenses'],
      ['PUT','/finance/expenses/' + id], ['DELETE','/finance/expenses/' + id]
    ];
    for (const [method, path] of restricted) {
      await call('', method, path, undefined, 401);
      await call(manager, method, path, undefined, 403);
    }
    for (const [method, path] of [['GET','/member/expired'], ['POST','/member/expiring-soon']]) {
      await call('', method, path, undefined, 401);
    }
    await call('', 'POST', '/auth/login', { data: other.email, password }, 401);
    await call('', 'POST', '/auth/login', { data: owner.email, password: 'a'.repeat(73) }, 400);
    await call('', 'POST', '/auth/user-login', {}, 404);
    await call(admin, 'POST', '/user/profile', {}, 404);
    await call('', 'GET', '/plans/public');
    await call('ZM_Cookie=invalid', 'GET', '/auth/is-authenticated', undefined, 401);
    await call(manager, 'GET', '/auth/is-authenticated');
    await call(admin, 'GET', '/finance/summary');
  });

  await t.test('directory, filtered lookup and detail never expose private fields or foreign subscriptions', async () => {
    const now = today();
    const fields = { name: 'Test', gym_id: ownerId, is_approved: true, password: hash, sessionIds: ['synthetic'], privateNote: 'hidden' };
    const member = await User.create(fields);
    const second = await User.create({ ...fields, name: 'Second' });
    const plan = await Plan.create({ gym_id: ownerId, name: 'Basic', nameKey: 'basic', price: 10,
      duration: 2, unit: 'days', public: true, status: 'active' });
    const sub = { gym_id: ownerId, user: member._id, planId: plan._id, plan: 'Basic', start_date: now, end_date: now };
    const subscriptions = await Subscription.create([sub, { ...sub, gym_id: other._id }, { ...sub, user: second._id }]);
    await User.updateOne({ _id: member._id }, { subscriptions: subscriptions.map(s => s._id) });
    for (const path of ['/member/get-members', '/member/get-members?filter=active', '/member/search?q=Test', '/member/' + member.id]) {
      const data = await (await call(admin, 'GET', path)).json();
      const row = data.member || data.members.find(m => m._id === member.id);
      assert.ok(row, path);
      assert.deepEqual(row.subscriptions.map(s => s._id), [subscriptions[0].id]);
      for (const field of ['password', 'privateNote', 'processing', 'sessionIds']) assert.equal(field in row, false);
    }
    const upcoming = await User.create({ ...fields, name: 'Future', gender: 'Female', address: 'Private address' });
    const tomorrow = new Date(+now + 86400000);
    const future = await Subscription.create({ ...sub, user: upcoming._id, start_date: tomorrow, end_date: tomorrow });
    await User.updateOne({ _id: upcoming._id }, { subscriptions: [future._id] });
    const directory = async path => (await (await call(admin, 'GET', '/member/' + path)).json()).members;
    assert.equal((await directory('search?filter=active&q=Future')).length, 0);
    assert.equal((await directory('search?q=male')).some(row => row._id === upcoming.id), false);
    assert.equal((await directory('search?q=.*')).length, 0);
    const inactive = await directory('get-members?filter=inactive');
    const futureRow = inactive.find(row => row._id === upcoming.id);
    assert.equal(futureRow.subscriptions[0].status, 'Upcoming');
    assert.equal('address' in futureRow, false);
    assert.equal('amount' in futureRow.subscriptions[0], false);
    assert.equal(inactive.some(row => row._id === member.id), false);
    await call(admin, 'DELETE', '/member/subscription/' + subscriptions[0].id, undefined, 409);
    assert.ok(await Subscription.exists({ _id: subscriptions[0]._id }));
    const expiry = await (await call(admin, 'POST', '/member/expiring-soon', {})).json();
    assert.doesNotMatch(JSON.stringify(expiry), /privateNote|sessionIds|password/);
    for (const fieldName of ['sessionIds','role','password','toJSON','constructor']) {
      await call(admin, 'POST', '/dashboard/add-field', { fieldName, fieldType: 'String' }, 400);
    }
    const otherMember = await User.create({ name: 'Another gym', gym_id: other._id });
    await call(admin, 'POST', '/dashboard/add-field', { fieldName: 'fixtureField', fieldType: 'Boolean' });
    assert.equal((await User.findById(member._id).lean()).fixtureField, false);
    assert.equal((await User.findById(otherMember._id).lean()).fixtureField, undefined);
    await call(admin, 'GET', '/member/search?q=' + 'a'.repeat(121), undefined, 400);
    await call(admin, 'GET', '/member/get-members?page=0', undefined, 400);
    await call(manager, 'GET', '/member/expired?offset=abc', undefined, 400);
    await call(admin, 'POST', '/admin/reject-user/invalid', {}, 400);

    const pending = await User.create({ name: 'Pending', gym_id: ownerId, gender: 'Other', address: 'Fixture' });
    await Subscription.create({ ...sub, user: pending._id, start_date: new Date(+now - 4 * DAY), end_date: new Date(+now - DAY) });
    await call(manager, 'POST', '/admin/approve-user/' + pending.id, {
      updatedAt: pending.updatedAt, planId: plan.id, version: plan.version, paymentMethod: 'cash'
    }, 403);
    await call(manager, 'PUT', '/member/' + pending.id, { name: 'Changed' }, 403);
    await call(admin, 'POST', '/admin/approve-user/' + pending.id, {
      updatedAt: pending.updatedAt, planId: plan.id, version: plan.version, paymentMethod: 'cash'
    }, 409);
    await call(admin, 'PUT', '/member/' + pending.id, { name: 'Changed', pendingOnly: 'true' }, 404);
    await call(admin, 'POST', '/admin/reject-user/' + pending.id, {}, 404);
    const queue = '/admin/pending-user-approvals';
    await call(manager, 'GET', queue + '?count=true', undefined, 403);
    await call(manager, 'GET', queue, undefined, 403);
    assert.equal((await (await call(admin, 'GET', queue + '?count=true')).json()).count, 0);
    assert.equal((await (await call(admin, 'GET', queue)).json()).data.length, 0);
    assert.equal(await Subscription.countDocuments({ user: pending._id }), 1);
    assert.equal((await User.findById(pending._id)).is_approved, false);
  });

  await t.test('manager photo lookup and first upload stay within active gym profiles', async t => {
    const progress = async () => (await call(manager, 'GET', '/member/photos/progress')).json();
    const find = async name => (await call(manager, 'POST', '/member/photos/search', { name })).json();
    for (const [path, method] of [['progress', 'GET'], ['search', 'POST'], ['add', 'POST']]) {
      await call('', method, '/member/photos/' + path, undefined, 401);
      await call(admin, method, '/member/photos/' + path, undefined, 403);
    }
    const before = await progress();
    const now = today();
    const create = async (fields = {}, offset = 0) => {
      const m = await User.create({ name: 'Alex Sample', gym_id: ownerId, is_approved: true,
        phone_number: '9000000001', dob: new Date('1990-04-02'), address: 'Hidden', ...fields });
      const date = new Date(+now + offset * DAY);
      await Subscription.create({ user: m._id, gym_id: m.gym_id, planId: ownerId, plan: 'Example', start_date: date, end_date: date });
      return m;
    };
    const member = await create();
    const duplicate = await create({ phone_number: '9000000002' });
    await create({ image: 'https://example.invalid/photo.jpg' });
    await create({ gym_id: other._id });
    await create({ is_approved: false });
    await create({ is_banned: true });
    await create({}, -1);
    await create({}, 1);
    await Subscription.create({ user: member._id, gym_id: ownerId, planId: ownerId, plan: 'Overlap',
      start_date: new Date(+now - DAY), end_date: now });
    assert.deepEqual(await progress(), { total: before.total + 3, completed: before.completed + 1 });
    for (const name of ['', 'Al', '.*', '9000000001', '1990-04-02', { $ne: '' }]) {
      await call(manager, 'POST', '/member/photos/search', { name }, 400);
    }
    const matches = await find('alex');
    assert.equal(matches.rows.length, 2);
    const row = matches.rows.find(r => r.mobile === '9000000001');
    assert.deepEqual(Object.keys(row).sort(), ['dob', 'mobile', 'name', 'selection', 'status']);
    assert.equal(row.status, 'Active');
    assert.equal(row.dob.slice(0, 10), '1990-04-02');
    let uploads = 0;
    t.mock.method(cloudinary, 'config', () => ({ cloud_name: 'fake', api_key: 'fake', api_secret: 'fake' }));
    t.mock.method(cloudinary.uploader, 'upload_stream', (_, done) => new Writable({
      write(chunk, encoding, next) { next(); },
      final(next) { uploads++; done(null, { secure_url: 'https://example.invalid/new.jpg' }); next(); }
    }));
    async function upload(selection, extra = false, valid = true) {
      const data = new FormData();
      data.set('selection', selection);
      if (extra) data.set('name', 'Wrong name');
      const bytes = Buffer.alloc(20);
      if (valid) bytes.write('ffd8ff', 'hex');
      data.set('image', new Blob([bytes], { type: 'image/jpeg' }), 'photo.jpg');
      return (await request('/member/photos/add', { method: 'POST', headers: { origin, cookie: manager }, body: data })).status;
    }
    assert.equal(await upload('invalid'), 403);
    assert.equal(await upload(row.selection, true), 400);
    assert.equal(await upload(row.selection, false, false), 400);
    assert.equal(await upload(row.selection), 200);
    assert.equal(await upload(row.selection), 409);
    assert.equal((await User.findById(member._id)).image, 'https://example.invalid/new.jpg');
    assert.equal((await find('alex')).rows.length, 1);
    assert.deepEqual(await progress(), { total: before.total + 3, completed: before.completed + 2 });
    await Subscription.deleteMany({ user: duplicate._id, gym_id: ownerId });
    assert.equal(await upload(matches.rows.find(r => r.mobile === '9000000002').selection), 409);
    assert.equal(uploads, 1);
  });

  await t.test('five-day session expiry is enforced on identity and data requests', async t => {
    const later = Date.now() + 5 * DAY + 1000;
    t.mock.method(Date, 'now', () => later);
    await call(admin, 'GET', '/auth/is-authenticated', undefined, 401);
    await call(manager, 'GET', '/member/expired', undefined, 401);
  });

  await t.test('logout invalidates only that session and changing a manager gym invalidates the old session', async () => {
    const second = await login(owner.email);
    await call(admin, 'POST', '/auth/logout');
    await call(admin, 'GET', '/auth/is-authenticated', undefined, 401);
    await call(admin, 'GET', '/finance/data', undefined, 401);
    await call(second, 'GET', '/auth/is-authenticated');
    await Manager.updateOne({ _id: staff._id }, { gym_id: other._id });
    await call(manager, 'GET', '/member/expired', undefined, 401);
    await call('', 'POST', '/auth/login', { data: staff.email, password }, 401);
  });

  await t.test('persistent sign-in throttling covers repeated requests without storing identifiers', async () => {
    const data = 'fixture@example.invalid';
    const now = Date.now();
    t.mock.method(Date, 'now', () => now);
    for (let i = 0; i < 15; i++) await call('', 'POST', '/auth/login', { data, password }, 401);
    const blocked = await call('', 'POST', '/auth/login', { data: data.toUpperCase(), password }, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    const rows = await mongoose.model('RequestLimit').find().lean();
    assert.ok(rows.length && rows.every(row => row.expiresAt instanceof Date));
    assert.equal(JSON.stringify(rows).includes(data), false);
  });
});
