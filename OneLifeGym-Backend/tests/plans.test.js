import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Writable } from 'node:stream';
import cloudinary from '../config/cloudinary.js';
import mongoose from 'mongoose';
import express from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcrypt';
import { expiry, parseDay, dateLabel, planFields, subscriptionTerms, statusFor, today, DAY } from '../services/planTerms.js';
import Admin from '../models/admin.js';
import Manager from '../models/manager.js';
import User from '../models/user.js';
import Subscription from '../models/subscription.js';
import Finance from '../models/finance.js';
import Expense from '../models/expense.js';
import Invoice from '../models/invoice.js';
import Plan from '../models/plan.js';
import { syncMemberNumbers } from '../services/memberNumbers.js';
import { paymentDetails } from '../services/membershipPayment.js';
import { memberDetails } from '../services/memberDetails.js';
import { memberOverview } from '../services/memberOverview.js';
import { getDateRange } from '../controllers/financeController.js';
import { watchApprovals, approvalsChanged } from '../services/approvalEvents.js';

test('approval notifications stay within one gym and stop on disconnect', () => {
  const received = [];
  const stop = watchApprovals('first', (...args) => received.push(args));
  approvalsChanged('second');
  approvalsChanged('first');
  stop();
  approvalsChanged('first');
  assert.deepEqual(received, [[]]);
});

const base = { name: 'Early Bird', duration: 3, unit: 'days', price: 1500, public: true, status: 'active' };
test('monthly plans use 30-day blocks, with inclusive dates and calendar years', () => {
  for (const [day, unit, duration, end] of [
    ['2024-01-31','months',1,'2024-02-29'], ['2025-01-31','months',1,'2025-03-01'],
    ['2026-02-01','months',2,'2026-04-01'], ['2026-02-01','months',3,'2026-05-01'],
    ['2024-02-29','years',1,'2025-02-28'], ['2026-12-01','months',1,'2026-12-30'],
    ['2026-12-31','days',1,'2026-12-31'], ['2026-12-31','days',2,'2027-01-01']
  ]) assert.equal(dateLabel(expiry(parseDay(day), { unit, duration })), end);
  const start = '2026-04-30';
  const extended = subscriptionTerms({ ...base, duration: 1, unit: 'months' }, { start_date: start, extra_days: 3 }, 'admin');
  assert.equal(dateLabel(extended.end_date), '2026-06-01');
  assert.equal((extended.end_date - extended.start_date) / DAY + 1, 33);
  assert.throws(() => parseDay('2025-02-29'));
  assert.equal(statusFor(today(), today()), 'Active');
  assert.equal(statusFor(new Date(+today() + DAY), new Date(+today() + DAY)), 'Upcoming');
  assert.equal(statusFor(new Date(+today() - DAY), new Date(+today() - DAY)), 'Expired');
});
test('server validates discounts, duration, scope and precision', () => {
  for (const invalid of [{ price: -1 }, { price: 1.123 }, { duration: 0 }, { duration: 1.5 },
    { name: '   ' }, { unit: 'minutes' }, { public: 'false' }]) assert.throws(() => planFields({ ...base, ...invalid }));
  assert.throws(() => subscriptionTerms(base, { extra_days: 1 }, 'manager'));
  assert.throws(() => subscriptionTerms(base, { discount: 1501 }, 'admin'));
  assert.equal(subscriptionTerms({ ...base, price: 10.15 }, { discount: 0.1 }, 'admin').amount, 10.05);
  assert.equal(subscriptionTerms(base, { start_date: '2027-01-01', extra_days: 5 }, 'admin').end_date.toISOString().slice(0,10), '2027-01-08');
});

test('payment dates and finance ranges use the same gym day', () => {
  const range = getDateRange('current_month', new Date('2026-12-31T20:00:00Z'));
  assert.equal(getDateRange('last_6_months', new Date('2024-08-31T12:00Z')).startDate.toISOString(), '2024-02-28T18:30:00.000Z');
  assert.equal(getDateRange('last_year', new Date('2024-02-29T12:00Z')).startDate.toISOString(), '2023-02-27T18:30:00.000Z');
  assert.equal(range.startDate.toISOString(), '2026-12-31T18:30:00.000Z');
  assert.equal(range.endDate.toISOString(), '2027-01-01T18:29:59.999Z');
  assert.throws(() => paymentDetails({ paymentMethod: 'cheque' }, 'admin', true));
  assert.throws(() => paymentDetails({ paymentMethod: 'cash', registrationFee: 500 }, 'admin', false));
});

test('member details validate required fields, optional inputs, and length limits', () => {
  const details = { name: 'Sample', gender: 'Prefer not to say', address: 'Example address' };
  assert.equal(memberDetails({ ...details, gender: 'Couple' }, { required: true }).gender, 'Couple');
  assert.deepEqual(memberDetails({ ...details, email: '', phone_number: '', dob: '', gym_time: '' }, { required: true }),
    { ...details, email: '', phone_number: '', dob: null, gym_time: '' });
  for (const bad of [
    { name: '   ' }, { name: 'x'.repeat(121) }, { address: '' }, { address: 'x'.repeat(501) },
    { gender: 'unknown' }, { gym_time: 'varies' }, { phone_number: '123' }, { email: 'abc@' },
  ]) assert.throws(() => memberDetails({ ...details, ...bad }, { required: true }));
  assert.throws(() => memberDetails({ dob: '2001-02-29' }), /date of birth/);
  assert.throws(() => paymentDetails({ paymentMethod: 'cash', transactionDate: '2001-02-29' }, 'admin', true), /transaction date/);
});

test('member counts use completed years, stored time preferences and missing values', async () => {
  const { stats, birthdayMembers } = await memberOverview([
    { name: 'Today', dob: parseDay('2000-12-31'), gender: 'Female', gym_time: 'morning', age: 21 },
    { name: 'Tomorrow', dob: parseDay('2000-01-01'), gender: 'Male', gym_time: 'evening' },
    { dob: parseDay('2000-12-30'), gender: 'Female', gym_time: 'afternoon' },
    { age: 30, gender: 'Other' }, { gender: 'Prefer not to say' }, { gender: 'Couple' }, {}
  ], parseDay('2026-12-31'));
  assert.deepEqual(stats, {
    total: 7,
    gender: { Female: 2, Male: 1, Other: 1, 'Prefer not to say': 1, Couple: 1, unknown: 1 },
    gymTime: { morning: 1, afternoon: 1, evening: 1, unknown: 4 },
    ages: { 26: 3, 30: 1, unknown: 3 }
  });
  assert.deepEqual(birthdayMembers.map(item => item.daysUntil), [0, 1]);
  const before = await memberOverview([{ dob: parseDay('2000-12-31') }], parseDay('2026-12-30'));
  assert.equal(before.stats.ages[25], 1);
});

test('isolated gym onboarding, approvals, access, snapshots, renewals and linked payments', {
  skip: process.env.TEST_LOCAL_MONGO !== 'true'
}, async t => {
  const db = 'one_life_plans_test_' + randomUUID().replaceAll('-', '');
  Object.assign(process.env, { JWT_SECRET: randomUUID(), NODE_ENV: 'production', RESEND_API_KEY: '', OTP_EMAIL: '',
    INVOICE_WHATSAPP_ENABLED: 'false', WHATSAPP_NOTICES_ENABLED: 'false', SMSTOKEN: '',
    MEMBER_PORTAL_ENABLED: 'false', DOTENV_CONFIG_PATH: 'tests/no-env', MONGO_URI: 'mongodb://127.0.0.1:27017/' + db });
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
  const app = express();
  let server;
  t.after(async () => {
    server?.close();
    if (mongoose.connection.host === '127.0.0.1' && mongoose.connection.name === db) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await Promise.all([User, Subscription, Finance, Plan, Invoice].map(model => model.init()));
  app.use(cookieParser(), express.json());
  app.use('/test', (await import('../routes/test.js')).default);
  for (const name of ['auth','plans','admin','member','user','finance']) {
    const module = name === 'plans' ? 'plan' : name;
    app.use('/' + name, (await import('../routes/' + module + 'Routes.js')).default);
  }
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const password = randomUUID();
  const hash = await bcrypt.hash(password, 4);
  const owner = await Admin.create({ name: 'Owner', email: 'owner@example.invalid', gym_name: 'Test', password: hash });
  delete process.env.GYM_ID;
  await call('', 'GET', '/plans/public', undefined, 503);
  process.env.NODE_ENV = 'development';
  assert.deepEqual((await call('', 'GET', '/plans/public')).plans, []);
  const otherGym = await Admin.create({ name: 'Other', email: 'other@example.invalid', gym_name: 'Other', password: hash });
  await call('', 'GET', '/plans/public', undefined, 503);
  process.env.NODE_ENV = 'production';
  process.env.GYM_ID = String(owner._id);
  await Manager.create({ name: 'Staff', email: 'staff@example.invalid', gym_id: owner._id, password: hash });
  async function call(cookie, method, path, body, expected = 200) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + path, {
      method, headers: body instanceof FormData ? { cookie } : { cookie, 'Content-Type': 'application/json' },
      body: body instanceof FormData ? body : JSON.stringify(body)
    });
    assert.equal(response.status, expected, method + ' ' + path.split('/')[1] + ' ' + response.status);
    if (path.endsWith('login')) return response.headers.get('set-cookie')?.split(';')[0];
    return response.headers.get('content-type')?.includes('json') ? response.json() : {};
  }
  const login = data => call('', 'POST', '/auth/login', { data, password });
  const admin = await login('Owner'), manager = await login('staff@example.invalid'), other = await login('Other');
  const get = (c,p,status) => call(c,'GET',p,undefined,status);
  const post = (c,p,b,s) => call(c,'POST',p,b,s);
  const put = (c,p,b,s) => call(c,'PUT',p,b,s);
  const localFetch = globalThis.fetch;
  function simulateMail(t) {
    const messages = [];
    Object.assign(process.env, { RESEND_API_KEY: 're_fake', OTP_EMAIL: 'sender@example.invalid' });
    t.after(() => Object.assign(process.env, { RESEND_API_KEY: '', OTP_EMAIL: '' }));
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      if (url.startsWith('http://127.0.0.1:')) return localFetch(url, options);
      assert.equal(url, 'https://api.resend.com/emails');
      const message = JSON.parse(options.body);
      messages.push(message);
      if (messages.length === 1) return Response.json({ statusCode: 403 }, { status: 403 });
      return Response.json({ id: randomUUID() });
    });
    return messages;
  }
  assert.equal((await get('', '/test/ping')).message, 'pong');
  await get('', '/test/send-test-message', 404);
  await get('', '/member/get-members', 401);
  await t.test('only admins can invite staff and failed invitations leave no account', async t => {
    const messages = simulateMail(t);
    const url = '/admin/invite-manager';
    const data = { name: 'New manager', email: 'invite@example.invalid', password: randomUUID() };
    await post('', url, data, 401);
    await post(manager, url, data, 403);
    assert.equal(messages.length, 0);
    await post(admin, url, data, 502);
    assert.equal(await Manager.exists({ email: data.email }), null);
    await post(admin, url, data, 201);
    assert.equal(messages.length, 2);
    assert.ok(!JSON.stringify(messages).includes(data.password));
    assert.deepEqual([messages[1].to].flat(), [data.email]);
  });
  await t.test('only admins create managers for their own gym without email delivery', async () => {
    const url = '/admin/managers';
    const data = { name: 'Front desk', email: ' Desk@Example.invalid ', password: randomUUID(), role: 'admin', gym_id: 'wrong' };
    await post('',url,data,401);
    await post(manager,url,data,403);
    await post(admin,url,{ ...data, name:' ' },400);
    await post(admin,url,{ ...data, password:'short' },400);
    await post(admin,url,{ ...data, email:'owner@example.invalid' },409);
    const added = await post(admin,url,data,201);
    assert.equal(added.manager.role,'manager');
    assert.equal(added.manager.password,undefined);
    await post(other,url,data,409);
    const record = await Manager.findById(added.manager.id);
    assert.ok(record.gym_id.equals(owner._id));
    assert.equal(record.email,'desk@example.invalid');
    assert.notEqual(record.password,data.password);
    const session = await post('', '/auth/login', { data: 'DESK@example.invalid', password: data.password });
    await get(session,'/member/expired');
    await get(session,'/finance/data',403);
    await post(session,url,data,403);
  });
  await t.test('expense access, retries, month changes and voids', async () => {
    const expenses = '/finance/expenses';
    const date = dateLabel(today());
    const month = date.slice(0, 7);
    const list = expenses + '?month=' + month;
    const bill = { date, name: ' Rent ', description: 'Gym', amount: 100.25, requestId: randomUUID() };
    await get('',list,401);
    await get(manager,list,403);
    await post(manager,expenses,bill,403);
    await get(admin,expenses + '?month=2026-13',400);
    for (const invalid of [{ name:'   ' }, { amount:0 }, { amount:-1 }, { amount:0.005 }, { amount:'5' },
      { description:'x'.repeat(501) }, { date:'2025-02-29' }, { date:dateLabel(new Date(+today()+DAY)) }]) {
      await post(admin,expenses,{ ...bill,...invalid },400);
    }
    const saved = await Promise.all([post(admin,expenses,bill,201),post(admin,expenses,bill,201)]);
    assert.equal(saved[0].id,saved[1].id);
    const path = expenses + '/' + saved[0].id;
    const edit = { ...bill, version:1, amount: 51.01 };
    assert.equal((await get(admin,list)).rows.length,1);
    assert.equal((await get(other,list)).rows.length,0);
    assert.equal((await get(admin,'/finance/data')).data.netEarnings,-100.25);
    assert.equal((await get(admin,'/finance/summary')).summary.current_month.totalExpenses,100.25);
    await put(manager,path,edit,403);
    await put(other,path,edit,404);
    await call(manager,'DELETE',path,edit,403);
    await call(other,'DELETE',path,edit,404);
    const previous = new Date(today());
    previous.setUTCDate(0);
    await put(admin,path,{ ...edit, date:dateLabel(previous) });
    await put(admin,path,edit,409);
    assert.equal((await get(admin,list)).totalExpenses,0);
    assert.equal((await get(admin,'/finance/data?period=last_month')).data.netEarnings,-51.01);
    await call(admin,'DELETE',path,{version:1},409);
    await call(admin,'DELETE',path,{version:2});
    await call(admin,'DELETE',path,{version:2},404);
    assert.equal((await get(admin,'/finance/data?period=last_month')).data.netEarnings,0);
  });
  assert.deepEqual((await get(admin,'/plans')).plans, []);
  await post(manager,'/plans',base,403);
  const { id } = await post(admin,'/plans',base,201);
  await post(admin,'/plans',{ ...base, name: ' EARLY   bird ' },409);
  const hidden = await post(admin,'/plans',{ ...base, name:'Private', public:false },201);
  const catalog = (await get(admin,'/plans')).plans;
  assert.ok(catalog.every(plan => Number.isFinite(Date.parse(plan.createdAt)) && plan.updatedAt === plan.createdAt));
  const publicPlans = (await get('','/plans/public')).plans;
  assert.equal(publicPlans.length,1);
  assert.equal(publicPlans[0].updatedAt, undefined);
  await get(manager,'/plans',403);
  assert.equal((await get(other,'/plans')).plans.length,0);
  await put(other,'/plans/' + id,{ version:1,status:'paused' },404);
  const imported = await User.create({ name: 'Imported sample', gym_id: owner._id, serial_no: '01506', is_approved: true });
  const personal = { gender: 'Prefer not to say', address: 'Example address' };
  const details = { ...personal, name:'Example', serial_no:'01', phone_number:'9000000001', planId:id, version:1, paymentMethod:'cash' };
  await post(other,'/member/add',details,409);
  await post(manager,'/member/add',details,403);
  assert.equal(await User.countDocuments(),1);
  await post(admin,'/member/add',{...details, paymentMethod:'cheque'},400);
  const created = await post(admin,'/member/add',details,201);
  assert.deepEqual(created,{success:true});
  await User.updateOne({ _id: imported._id }, { email: 'unique@example.invalid' });
  await post(admin,'/member/add',{ ...details, email: 'unique@example.invalid' },409);
  const member = await User.findOne({name:'Example'});
  assert.equal(member.serial_no,'1507');
  assert.equal(member.dob,undefined);
  const sub = await Subscription.findOne();
  assert.equal(await Finance.countDocuments(),1);
  const original = await Invoice.findById(sub.id).lean();
  assert.equal(original.serial, '1507');
  assert.equal(original.total, 1500);
  await t.test('only the owning admin can access history or the invoice file', async () => {
    const url = '/finance/invoices';
    const pdf = url + '/' + sub.id + '/pdf';
    await get('', pdf, 401);
    await get(manager, url, 403);
    await get(manager, pdf, 403);
    await get(other, pdf, 404);
    await get(admin, url + '/bad/pdf', 400);
    assert.equal((await get(other, url)).rows.length, 0);
    const [row] = (await get(admin, url + '?search=1507')).rows;
    assert.equal(row.number, original.number);
    assert.equal(row.status, 'Current');
    assert.equal(row.phone, undefined);
    await get(admin, pdf);
    await get(admin, pdf + '?download=1');
  });
  await t.test('invoice history distinguishes unsupported, changed and missing mobile numbers', async () => {
    const url = '/finance/invoices';
    const invoice = { _id: sub._id };
    const profile = { _id: member._id };
    const row = async () => (await get(admin, url + '?search=1507')).rows[0];
    try {
      const unsupported = '5000000001';
      await Invoice.updateOne(invoice, { phone: unsupported });
      await User.updateOne(profile, { phone_number: unsupported });
      const recorded = await row();
      assert.equal(recorded.status, 'Invalid mobile format for WhatsApp');
      assert.equal(recorded.phone, undefined);
      await get(admin, url + '/' + sub.id + '/pdf');

      await User.updateOne(profile, { phone_number: details.phone_number });
      assert.equal((await row()).status, 'Mobile changed');
      await Invoice.updateOne(invoice, { $unset: { phone: 1 } });
      assert.equal((await row()).status, 'Mobile changed');
      await User.updateOne(profile, { $unset: { phone_number: 1 } });
      assert.equal((await row()).status, 'No mobile');
    } finally {
      await Invoice.updateOne(invoice, { phone: original.phone });
      await User.updateOne(profile, { phone_number: details.phone_number });
    }
  });
  assert.match(original.number, /^OLG\/\d\d-\d\d\/000001$/);
  assert.equal((await get(admin,'/plans')).plans.find(p => p._id === id).activeMembers,1);
  for (const path of ['/member/get-members','/member/get-birthdays','/member/search','/member/'+member.id,
    '/member/'+member.id+'/subscriptions','/finance/data']) await get(manager,path,403);
  await get(other,'/member/'+member.id,404);
  await put(manager,'/member/'+member.id,{name:'Changed'},403);
  await put(manager,'/member/subscription/'+sub.id,{},403);
  await call(manager,'DELETE','/member/subscription/'+sub.id,undefined,403);
  await post(manager,'/member/'+member.id+'/subscription',details,403);
  await post(manager,'/user/profile',{userId:member.id},404);
  await post('','/user/subscriptions',{},404);
  const safe = (await post(manager,'/member/expiring-soon',{})).expiringSoon[0];
  assert.deepEqual(Object.keys(safe).sort(),['days_left','image','name','subscription_plan','subscriptions']);
  assert.deepEqual(Object.keys(safe.subscriptions[0]).sort(),['duration','end_date','plan','start_date','status','unit']);
  const reg = { ...personal, whatsappConsent:'yes', email:'pending@example.invalid', gym_time:'evening', phone:'9000000002', dob:'2001-01-01', name:'Pending', planId:id, version:1 };
  await post('','/auth/user-register',{...reg,planId:hidden.id},409);
  await post('','/auth/user-register',reg,201);
  assert.equal(await Subscription.countDocuments(),1);
  await get(manager,'/admin/pending-user-approvals',403);
  const pending = (await get(admin,'/admin/pending-user-approvals')).data[0];
  await t.test('only approved members of this gym contribute to the admin overview', async () => {
    const url = '/member/get-birthdays';
    await get('', url, 401);
    assert.equal((await get(other, url)).stats.total, 0);
    const sample = await User.findByIdAndUpdate(member.id, { dob: today(), gym_time: 'morning' });
    try {
      const result = await get(admin, url);
      assert.equal(result.stats.total, 2);
      assert.equal(result.stats.gymTime.morning, 1);
      assert.equal(result.stats.gymTime.evening, undefined);
      const birthday = result.birthdayMembers.find(row => row._id === member.id);
      assert.equal(birthday.plan, base.name);
      assert.equal(birthday.active, true);
      assert.equal(birthday.daysUntil, 0);
      assert.equal(birthday.dob, undefined);
      assert.equal(birthday.subscriptions, undefined);
      assert.equal(birthday.phone_number, undefined);
    } finally {
      await User.updateOne({ _id: sample._id }, { $unset: { dob: 1, gym_time: 1 } });
    }
  });
  assert.ok(!('gym_id' in pending) && !('subscriptions' in pending));
  assert.equal(pending.gym_time, 'evening');
  assert.equal(pending.whatsappOptIn, true);
  assert.equal(pending.serial_no, undefined);
  const path = '/admin/approve-user/'+pending._id;
  await post(manager,'/admin/reject-user/'+pending._id,{},403);
  await put(manager,'/member/'+pending._id,{address:'Changed'},403);
  await put(admin,'/member/'+pending._id,{address:'Changed',is_approved:true,gym_id:'ignored',whatsappConsent:'yes',pendingOnly:'true'});
  const updated = (await get(admin,'/admin/pending-user-approvals')).data[0];
  await put(admin,'/member/'+pending._id,{address:'Stale',expectedUpdate:pending.updatedAt,pendingOnly:'true'},404);
  assert.equal(updated.address,'Changed');
  assert.equal(updated.whatsappOptIn,true);
  assert.equal(updated.is_approved,false);
  await put(admin,'/plans/'+id,{version:1,price:2000,duration:6,name:'Renamed'});
  const editedPlan = (await get(admin, '/plans')).plans.find(plan => plan._id === id);
  assert.ok(editedPlan.updatedAt > catalog.find(plan => plan._id === hidden.id).updatedAt);
  await put(admin,'/plans/'+id,{version:1,status:'paused'},409);
  await post(manager,path,{...reg,updatedAt:updated.updatedAt},403);
  const approve = {planId:id,version:2,updatedAt:updated.updatedAt,paymentMethod:'upi'};
  await post(admin,path,{...approve,paymentMethod:undefined},400);
  const concurrent = async () => {
    const response = await fetch('http://127.0.0.1:' + server.address().port + path, {
      method: 'POST', headers: { cookie: admin, 'Content-Type': 'application/json' }, body: JSON.stringify(approve)
    });
    return response.status;
  };
  await get('', '/admin/pending-events', 401);
  await get(manager, '/admin/pending-events', 403);
  const stream = await fetch('http://127.0.0.1:' + server.address().port + '/admin/pending-events', {
    headers: { cookie: admin }, signal: AbortSignal.timeout(5000)
  });
  const reader = stream.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    assert.match((await reader.read()).value, /^retry:/);
    await t.test('one approval sends one pair of emails even when Resend rejects the first', async t => {
      const messages = simulateMail(t);
      const warnings = t.mock.method(console, 'warn', () => {});
      await post(other, path, approve, 409);
      assert.equal(messages.length, 0);
      assert.deepEqual((await Promise.all([concurrent(), concurrent()])).sort(), [200,409]);
      await post(admin, path, approve, 409);
      assert.equal(messages.length, 2);
      for (const message of messages) assert.deepEqual([message.to].flat(), [reg.email]);
      assert.match(messages[0].subject, /Approved/);
      assert.match(messages[1].text, /Renamed.*₹2000/);
      assert.equal(warnings.mock.callCount(), 1);
    });
    assert.equal((await reader.read()).value, 'data: refresh\n\n');
  } finally {
    await reader.cancel();
  }
  await post(admin,path,approve,409);
  assert.equal((await get(admin,'/admin/pending-user-approvals')).data.length,0);
  await put(manager,'/member/'+pending._id,{name:'Again'},403);
  assert.equal(await Finance.countDocuments(),2);
  assert.equal((await Subscription.findById(sub.id)).amount,1500);
  assert.equal((await User.findById(pending._id)).serial_no, '1508');
  await t.test('admin can revoke opt-in and changing the mobile resets it', async () => {
    const profile = '/member/' + pending._id;
    const optedIn = async () => (await User.findById(pending._id)).whatsappOptIn;
    await put(admin, profile, { whatsappConsent: 'no' });
    assert.equal(await optedIn(), false);
    await put(admin, profile, { whatsappConsent: 'yes' });
    assert.equal(await optedIn(), true);
    await put(admin, profile, { phone_number: details.phone_number });
    assert.equal(await User.countDocuments({ gym_id: owner._id, phone_number: details.phone_number }), 2);
    assert.equal(await optedIn(), false);
    await put(admin, profile, { phone_number: reg.phone });
  });
  await post('','/auth/user-login',{phone:reg.phone,dob:reg.dob},404);
  process.env.MEMBER_PORTAL_ENABLED = 'true';
  const user = await post('','/auth/user-login',{phone:reg.phone,dob:reg.dob});
  assert.equal((await post(user,'/user/profile',{userId:member.id})).user._id,pending._id);
  assert.equal((await post(user,'/user/subscriptions',{})).subscriptions[0].plan,'Renamed');
  process.env.MEMBER_PORTAL_ENABLED = 'false';
  await post(user,'/user/profile',{},404);
  await get(user,'/auth/is-authenticated',401);
  await put(admin,'/plans/'+id,{version:2,status:'paused'});
  assert.equal((await get('','/plans/public')).plans.length,0);
  await post(admin,'/member/'+member.id+'/subscription',approve,409);
  await put(admin,'/plans/'+id,{version:3,status:'archived'});
  const past = dateLabel(new Date(+today()-DAY));
  await put(admin,'/member/subscription/'+sub.id,{updatedAt:sub.updatedAt,start_date:past,end_date:past,discount:100});
  assert.equal((await Finance.findOne({subscription:sub.id})).amount,1400);
  const shortened = await Subscription.findById(sub.id);
  await put(admin, '/member/subscription/' + sub.id, { updatedAt: shortened.updatedAt, discount: 100 });
  assert.equal(dateLabel((await Subscription.findById(sub.id)).end_date), past);
  assert.equal((await get(manager,'/member/expired')).expiredSubscriptions[0].subscriptions[0].plan,base.name);
  await put(admin,'/plans/'+id,{version:4,status:'active'});
  const historyUrl = '/member/' + member.id + '/subscriptions';
  const renewUrl = '/member/' + member.id + '/subscription';
  assert.equal((await get(admin, historyUrl)).renewalStart, null);
  const renew = {planId:id,version:5,start_date:dateLabel(today()),amount:1,paymentMethod:'card'};
  await post(admin, renewUrl, { ...renew, startMode: 'afterCurrent' }, 409);
  const added = await post(admin,'/member/'+member.id+'/subscription',renew,201);
  assert.equal(added.subscription.amount,2000);
  await t.test('WhatsApp is scoped, consent-gated and safe on duplicate and uncertain sends', async t => {
    const url = '/finance/invoices/' + added.subscription._id + '/send';
    const consent = { consent: true };
    process.env.INVOICE_WHATSAPP_ENABLED = 'false';
    await post(admin, url, consent, 409);
    const localFetch = globalThis.fetch;
    const requests = [];
    t.mock.method(globalThis, 'fetch', async (target, options) => {
      if (target.startsWith('http://127.0.0.1:')) return localFetch(target, options);
      assert.equal(target, 'https://www.fast2sms.com/dev/whatsapp');
      requests.push(JSON.parse(options.body));
      if (requests.length === 1) return Response.json({ return: false }, { status: 429 });
      if (requests.length === 2) return Response.json({ return: true, request_id: 'sample' });
      if (requests.length === 3) throw new Error('timeout');
      return Response.json({ return: false }, { status: 400 });
    });
    Object.assign(process.env, { INVOICE_WHATSAPP_ENABLED: 'true', INVOICE_MESSAGE_ID: '123', RENEWAL_INVOICE_MESSAGE_ID: '124',
      INVOICE_PHONE_NUMBER_ID: '456', SMSTOKEN: 'synthetic', INVOICE_API_ORIGIN: 'https://test.invalid' });
    t.after(() => { process.env.INVOICE_WHATSAPP_ENABLED = 'false'; });
    await post(admin, url, {}, 400);
    await post(manager, url, consent, 403);
    await post(other, url, consent, 409);
    await post(admin, '/finance/invoices/' + sub.id + '/send', consent, 409);
    await get('', '/finance/invoice-media/bad.pdf', 404);
    assert.equal(requests.length, 0);
    const { afterPayment } = await import('../services/invoiceDelivery.js');
    await afterPayment(owner._id, added.subscription, 'manager', { invoiceConsent: 'yes' });
    await afterPayment(owner._id, added.subscription, 'admin', {});
    assert.equal(requests.length, 0);
    await Promise.all([1,2].map(() => afterPayment(owner._id, added.subscription, 'admin', { invoiceConsent: 'yes' })));
    assert.equal(requests.length, 2);
    assert.equal(requests[1].variables_values.split('|').length, 6);
    assert.equal(requests[1].message_id, '124');
    assert.equal(requests[1].numbers, details.phone_number);
    const path = new URL(requests[1].media_url).pathname;
    await get('', path);
    await User.updateOne({ _id: member._id }, { phone_number: '9000000049' });
    await get('', path, 404);
    await User.updateOne({ _id: member._id }, { phone_number: details.phone_number });
    const key = { _id: added.subscription._id };
    assert.equal((await Invoice.findOne(key)).delivery, 'Accepted');
    await post(admin, url, consent, 409);
    await Invoice.updateOne(key, { mediaUntil: new Date(0), attemptedAt: new Date(0) });
    await get('', path, 404);
    assert.equal((await post(admin, url, consent)).delivery, 'Unknown');
    assert.equal(requests.length, 3);
    await Invoice.updateOne(key, { attemptedAt: new Date(0) });
    assert.equal((await post(admin, url, consent)).delivery, 'Rejected');
    await get('', new URL(requests[3].media_url).pathname, 404);
  });
  const nextDay = dateLabel(new Date(+today() + 6 * DAY));
  const afterCurrent = { ...renew, startMode: 'afterCurrent', start_date: nextDay };
  assert.equal((await get(admin, historyUrl + '?filter=expired')).renewalStart, nextDay);
  await post(admin, renewUrl, { ...afterCurrent, start_date: dateLabel(new Date(+today() + 7 * DAY)) }, 409);
  const scheduled = await post(admin, renewUrl, afterCurrent, 201);
  assert.equal(scheduled.subscription.start_date.slice(0, 10), nextDay);
  const filtered = await get(admin, historyUrl + '?filter=upcoming');
  assert.equal(filtered.renewalStart, nextDay);
  assert.equal(filtered.upcomingStart, nextDay);
  await post(admin, renewUrl, afterCurrent, 409);
  await post(admin,'/member/'+member.id+'/subscription',renew,409);
  assert.equal(await Finance.countDocuments(),4);
  assert.equal(await Invoice.countDocuments(),4);
  assert.deepEqual(await Invoice.findById(sub.id).lean(), original);
  assert.equal((await get(admin, '/finance/invoices?search=' + original.number)).rows[0].status, 'Terms changed');
  await call(admin,'DELETE','/member/subscription/'+added.subscription._id);
  assert.ok((await get(admin, '/finance/invoices')).rows.some(row => row.status === 'Archived'));
  const futureOnly = await get(admin, historyUrl + '?filter=current');
  assert.equal(futureOnly.renewalStart, null);
  assert.equal(futureOnly.upcomingStart, nextDay);
  assert.equal((await get(admin, '/finance/dashboard')).activeMembers, 1);
  await call(admin, 'DELETE', '/member/subscription/' + scheduled.subscription._id);
  assert.equal(await Finance.countDocuments(),2);
  assert.equal((await Finance.findOne({subscription:sub.id})).amount,1400);
  const report = (await get(admin,'/finance/data')).data;
  assert.equal(report.totalRevenue,3400);
  await t.test('dashboard limits monthly totals and active membership to this gym’s admins', async () => {
    const url = '/finance/dashboard';
    await get('', url, 401);
    await get(manager, url, 403);
    assert.deepEqual(await get(other, url), {
      subscriptions: 0, activeMembers: 0, totalRevenue: 0, totalExpenses: 0, netEarnings: 0,
      topPlan: null, topPlanRevenue: 0, paymentMethods: []
    });
    assert.deepEqual(await get(admin, url), {
      subscriptions: 2, activeMembers: 1, totalRevenue: 3400, totalExpenses: 0, netEarnings: 3400,
      topPlan: report.highestRevenuePlan.plan, topPlanRevenue: report.highestRevenuePlan.revenue,
      paymentMethods: [{ method: 'cash', count: 1 }, { method: 'upi', count: 1 }]
    });
  });
  await t.test('payment ranking covers the whole period and transactions are paged separately', async () => {
    const url = '/finance/data';
    await get('', url, 401);
    await get(manager, url + '?view=transactions', 403);
    await get(admin, url + '?page=0', 400);
    const rows = await Finance.insertMany(Array.from({ length: 20 }, (_, i) => ({
      admin: owner._id, user: member._id, amount: i ? 50 : 0, method: 'upi', plan: 'Sample'
    })));
    try {
      const summary = (await get(admin, url + '?view=summary')).data;
      assert.equal(summary.tableData, undefined);
      assert.equal(summary.chartData, undefined);
      assert.equal(summary.subscriptions, (await get(admin, '/finance/dashboard')).subscriptions);
      assert.deepEqual(summary.paymentMethods, [{ method: 'upi', count: 20 }, { method: 'cash', count: 1 }]);
      assert.deepEqual((await get(other, url)).data.paymentMethods, []);
      assert.deepEqual((await get(admin, url + '?period=last_month')).data.paymentMethods, []);
      const first = (await get(admin, url + '?view=transactions')).data;
      const last = (await get(admin, url + '?view=transactions&page=2')).data;
      assert.equal(first.paymentMethods, undefined);
      assert.equal(first.tableData.length, 20);
      assert.ok(first.hasMore && !last.hasMore);
      assert.equal(new Set([...first.tableData, ...last.tableData].map(row => row.id)).size, 22);
    } finally {
      await Finance.deleteMany({ admin: owner._id, _id: { $in: rows.map(row => row._id) } });
    }
  });
  await t.test('custom finance dates include both India-time boundaries and filter all views by gym', async () => {
    const baseUrl = '/finance/data?period=custom';
    const reportUrl = baseUrl + '&start=2004-02-29&end=2004-02-29';
    await get(manager, reportUrl, 403);
    await get(admin, baseUrl, 400);
    await get(admin, baseUrl + '&start=2003-02-29&end=2003-03-01', 400);
    await get(admin, baseUrl + '&start=2004-03-01&end=2004-02-29', 400);

    const dates = ['2004-02-28T18:29:59.999Z', '2004-02-28T18:30:00.000Z',
      '2004-02-29T18:29:59.999Z', '2004-02-29T18:30:00.000Z'];
    const rows = await Finance.insertMany(dates.map((date, index) => ({
      admin: owner._id, user: member._id, date, amount: index + 1, method: 'cash', plan: 'Custom range fixture',
    })));
    const otherRow = await Finance.create({ admin: otherGym._id, user: member._id,
      date: dates[1], amount: 100, method: 'cash', plan: 'Other gym fixture' });
    const expense = await Expense.create({ admin: owner._id, date: dates[2], paise: 125,
      name: 'Custom range expense', requestId: randomUUID() });
    try {
      const summary = (await get(admin, reportUrl + '&view=summary')).data;
      assert.equal(summary.startDate, dates[1]);
      assert.equal(summary.endDate, dates[2]);
      assert.equal(summary.totalRevenue, 5);
      assert.equal(summary.totalExpenses, 1.25);
      assert.equal(summary.netEarnings, 3.75);
      assert.equal(summary.subscriptions, 2);
      const transactions = (await get(admin, reportUrl + '&view=transactions')).data;
      assert.deepEqual(transactions.tableData.map(row => row.id), [rows[2].id, rows[1].id]);
    } finally {
      await Finance.deleteMany({ _id: { $in: [...rows, otherRow].map(row => row._id) } });
      await Expense.deleteOne({ _id: expense._id });
    }
  });
  await t.test('active members include both date boundaries and count overlapping terms once', async () => {
    const day = today();
    const term = { gym_id: owner._id, user: imported._id, planId: id, plan: base.name, end_date: day };
    const rows = await Subscription.create([
      { ...term, start_date: new Date(+day - 40 * DAY) },
      { ...term, start_date: day }
    ]);
    try {
      const figures = await get(admin, '/finance/dashboard');
      assert.equal(figures.activeMembers, 2);
      assert.equal(figures.subscriptions, 2);
      await Subscription.deleteOne({ _id: rows[1]._id });
      assert.equal((await get(admin, '/finance/dashboard')).activeMembers, 2);
    } finally {
      await Subscription.deleteMany({ _id: { $in: rows.map(row => row._id) } });
    }
  });
  await t.test('expenses reduce net earnings without changing collections or plan rankings', async () => {
    const date = dateLabel(today());
    await post(admin, '/finance/expenses', { date, name: 'Repairs', amount: 25.55, requestId: randomUUID() }, 201);
    const updated = (await get(admin, '/finance/data')).data;
    assert.equal(updated.totalRevenue, 3400);
    assert.equal(updated.netEarnings, 3374.45);
    assert.equal((await get(admin, '/finance/dashboard')).netEarnings, updated.netEarnings);
    assert.deepEqual(updated.highestRevenuePlan, report.highestRevenuePlan);
    assert.deepEqual(updated.tableData, report.tableData);
    const month = await get(admin, '/finance/expenses?month=' + date.slice(0, 7));
    assert.equal(month.netEarnings, updated.netEarnings);
  });
  assert.ok(report.tableData.some(record => record.memberRollNo === '1507' && record.method === 'cash'));
  await post('','/auth/user-register',{...personal, name:'No selection', aadhar:'5555'},201);
  const offline = (await get(admin,'/admin/pending-user-approvals')).data[0];
  assert.equal(offline.phone_number, undefined);
  assert.equal((await User.findById(offline._id)).aadhar_number, undefined);
  const decision = {updatedAt:offline.updatedAt,planId:id,version:5,paymentMethod:'google_pay',registrationFee:500,
    discount:125.25,transactionDate:'2004-02-29'};
  await post(manager,'/admin/approve-user/'+offline._id,decision,403);
  await post(admin,'/admin/approve-user/'+offline._id,{...decision,paymentMethod:'bank_transfer'},400);
  await post(admin,'/admin/approve-user/'+offline._id,{...decision,transactionDate:dateLabel(new Date(+today()+DAY))},400);
  await post(admin,'/admin/approve-user/'+offline._id,decision);
  const enrolled = await User.findById(offline._id);
  assert.equal(enrolled.serial_no, '1509');
  const receipt = await Finance.findOne({user:offline._id});
  assert.equal(receipt.amount, 2374.75);
  assert.equal(receipt.method, 'google_pay');
  assert.equal(await Finance.countDocuments({subscription:receipt.subscription}),1);
  assert.equal((await Invoice.findById(receipt.subscription)).total, receipt.amount);
  await t.test('subscription history reports the paid total and recorded purchase date for the owning gym', async () => {
    const history = '/member/' + enrolled.id + '/subscriptions';
    const [entry] = (await get(admin, history + '?filter=current')).subscriptions;
    assert.equal(entry.amount, 1874.75);
    assert.equal(entry.discount, 125.25);
    assert.equal(entry.registrationFee, 500);
    assert.equal(entry.totalAmount, receipt.amount);
    assert.deepEqual(entry.payment, { method: 'google_pay', date: '2004-02-28T18:30:00.000Z' });
    assert.equal(entry.start_date.slice(0, 10), dateLabel(today()));
    await get(manager, history, 403);
    assert.deepEqual((await get(other, history)).subscriptions, []);

    const quote = await Subscription.create({ gym_id: owner._id, user: enrolled._id, planId: id, plan: 'Older quote',
      source: 'self_registration', amount: 950, start_date: parseDay('2001-01-01'), end_date: parseDay('2001-01-31') });
    const mismatched = await Finance.create({ admin: otherGym._id, user: enrolled._id, subscription: quote._id, amount: 100, method: 'cash' });
    try {
      const [older] = (await get(admin, history + '?filter=expired')).subscriptions;
      assert.equal(older._id, quote.id);
      assert.equal(older.totalAmount, 950);
      assert.equal(older.payment, null);
    } finally {
      await Finance.deleteOne({ _id: mismatched._id });
      await Subscription.deleteOne({ _id: quote._id });
    }
  });
  await put(admin,'/member/'+offline._id,{serial_no:'999',gym_time:'varies'},400);
  await put(admin,'/member/'+offline._id,{serial_no:'999',gym_time:''});
  assert.equal((await User.findById(offline._id)).serial_no, '1509');
  await post(admin,'/admin/reject-user/'+offline._id,{},404);
  // Simulate the import raising the largest issued number after first-run initialization.
  await User.updateOne({_id: imported._id}, {$set:{serial_no:'02000'}});
  await syncMemberNumbers(String(owner._id));
  const newMember = { ...personal, planId:id, version:5, paymentMethod:'phonepe' };
  await Promise.all([
    post(admin,'/member/add',{...newMember,name:'Concurrent one'},201),
    post(admin,'/member/add',{...newMember,name:'Concurrent two'},201),
  ]);
  const assignedIds = await User.find({name:/^Concurrent/}).distinct('serial_no');
  assert.deepEqual(assignedIds.sort(), ['2001','2002']);
  const concurrentNumbers = await Invoice.find({ member: /^Concurrent/ }).distinct('number');
  assert.equal(concurrentNumbers.length, 2);
  assert.equal((await User.findById(imported._id)).serial_no, '02000');
  await post('','/auth/user-register',{...personal,name:'Invalid',dob:'2001-02-29',phone:'9000000004'},400);
  await post('','/auth/user-register',{name:'Legacy',dob:'2000-02-29',phone:'9000000004',subscription_plan:'Custom'},400);
  await post(manager,'/member/add',{...details,serial_no:'X',phone_number:'9000000044',version:5,discount:500},403);
  assert.equal(await User.countDocuments({processing:true}),0);
  assert.equal(await User.countDocuments(),6);

  function multipart(fields, blob) {
    const data = new FormData();
    for (const [key, value] of Object.entries(fields)) data.set(key, value);
    data.set('image', blob, 'test.png');
    return data;
  }
  const syntheticPhoto = new Blob([Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSsQAAAAASUVORK5CYII=', 'base64'
  )], { type: 'image/png' });
  const counts = async () => Promise.all([User, Subscription, Finance, Invoice].map(model => model.countDocuments()));
  const beforeUpload = await counts();
  const firstEnrollment = { ...newMember, name: 'Upload recovery', phone_number: '9000000010' };
  const noStorage = t.mock.method(cloudinary, 'config', () => ({}));
  const unavailable = await post(admin, '/member/add', multipart(firstEnrollment, syntheticPhoto), 503);
  assert.equal(unavailable.field, 'image');
  assert.match(unavailable.message, /photo storage is not configured.*Remove the photo/i);
  await post('', '/auth/user-register', multipart({ ...personal, name: 'Offline photo request' }, syntheticPhoto), 503);
  await post(admin, '/member/add', multipart({ ...firstEnrollment, paymentMethod: '' }, syntheticPhoto), 400);
  assert.deepEqual(await counts(), beforeUpload);
  await post(admin, '/member/add', firstEnrollment, 201);
  assert.deepEqual(await counts(), beforeUpload.map(n => n + 1));
  const sharedPhoto = await post(admin, '/member/add', multipart(firstEnrollment, syntheticPhoto), 503);
  assert.equal(sharedPhoto.field, 'image');
  noStorage.mock.restore();

  const staged = await counts();
  await t.test('failed invoice write rolls back membership and payment', async t => {
    t.mock.method(Invoice, 'create', async () => { throw new Error('Synthetic write failure'); });
    await post(admin, '/member/add', { ...newMember, name: 'Invoice rollback' }, 500);
    assert.deepEqual(await counts(), staged);
  });
  const financeFailure = t.mock.method(Finance, 'create', async () => {
    throw new Error('Internal test detail');
  });
  const failed = await post(admin, '/member/add', { ...newMember, name: 'Failed payment write' }, 500);
  financeFailure.mock.restore();
  assert.match(failed.message, /Reference [a-f0-9]{8}/);
  assert.doesNotMatch(failed.message, /Internal test detail/);
  assert.deepEqual(await counts(), staged);

  const config = t.mock.method(cloudinary, 'config', () => ({
    cloud_name: 'synthetic', api_key: 'synthetic', api_secret: 'synthetic',
  }));
  const rejected = t.mock.method(cloudinary.uploader, 'upload_stream', (_options, done) => new Writable({
    write(_chunk, _encoding, next) { next(); },
    final(next) { done({ http_code: 401, message: 'Internal provider detail' }); next(); },
  }));
  const providerError = await post(admin, '/member/add', multipart({ ...newMember, name: 'Rejected photo' }, syntheticPhoto), 503);
  assert.match(providerError.message, /storage rejected its credentials/i);
  assert.doesNotMatch(providerError.message, /Internal provider detail/);
  assert.deepEqual(await counts(), staged);
  rejected.mock.restore();
  const photos = [];
  t.mock.method(cloudinary.uploader, 'upload_stream', (options, done) => new Writable({
    write(chunk, _encoding, next) {
      photos.push({ length: chunk.length, resource: options.resource_type });
      next();
    },
    final(next) {
      done(null, { secure_url: 'https://example.invalid/test-photo.png' });
      next();
    },
  }));
  await post('', '/auth/user-register', multipart({ ...personal, name: 'Photo request' }, syntheticPhoto), 201);
  await post(admin, '/member/add', multipart({ ...newMember, name: 'Photo walk-in' }, syntheticPhoto), 201);
  await post('', '/auth/user-register', multipart({ ...personal, name: 'Invalid file' },
    new Blob(['text'], { type: 'text/plain' })), 400);
  await post(admin, '/member/add', multipart({ ...newMember, name: 'Oversize file' },
    new Blob([new Uint8Array(3 * 1024 * 1024 + 1)], { type: 'image/png' })), 413);
  assert.equal(await User.countDocuments({ image: 'https://example.invalid/test-photo.png' }), 2);
  assert.equal(photos.length, 2);
  assert.ok(photos.every(photo => photo.resource === 'image' && photo.length > 0));
  config.mock.restore();
  await t.test('recent members are limited to six approved enrollments and expiry pages include all eligible rows', async () => {
    const recent = '/member/recent';
    await get('', recent, 401);
    const gym_id = owner._id;
    const now = today();
    const people = await User.insertMany(Array.from({ length: 102 }, (_, index) => ({
      name: 'Recent ' + index, gym_id, is_approved: index !== 101, image: 'sample.jpg',
      enrolledAt: new Date(Date.now() + index * 1000), address: 'Private address', phone_number: String(8000000000 + index)
    })));
    await Subscription.insertMany(people.map((person, index) => ({
      user: person._id, gym_id, planId: id, plan: 'Sample', start_date: new Date(+now - DAY * 30),
      end_date: new Date(+now - DAY * (index === 101 ? 1 : 2)), amount: 1234, discount: 300
    })));
    await get(manager, recent, 403);
    const { members } = await get(admin, recent + '?limit=500&offset=80&search=other');
    assert.deepEqual(members.map(m => m.name), people.slice(95, 101).reverse().map(m => m.name));
    assert.deepEqual((await get(other, recent)).members, []);
    for (const row of members) {
      assert.deepEqual(Object.keys(row).sort(), ['image', 'name', 'subscriptions']);
      assert.deepEqual(Object.keys(row.subscriptions[0]).sort(), ['end_date', 'plan', 'start_date', 'status']);
      assert.equal(row.subscriptions[0].status, 'Expired');
    }
    const first = (await get(manager, '/member/expired')).expiredSubscriptions;
    const next = (await get(manager, '/member/expired?offset=100')).expiredSubscriptions;
    assert.equal(first.length, 100);
    const matches = [...first, ...next].filter(row => row.name.startsWith('Recent '));
    assert.equal(new Set(matches.map(m => m.name)).size, 101);
    assert.ok(matches.every(m => !m.phone_number && !m.address && !m._id && !m.subscriptions[0].amount));
  });
});



