import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { parseReport, syncReports } from '../services/whatsappReports.js';
import Invoice from '../models/invoice.js';

const row = { fast2sms_request_id: 'example', request_id: 'other', phone_number_id: '123',
  status: 'failed', status_description: 'Message Undeliverable (Error: 131026)' };

test('matches provider identifiers, preserves only numeric codes and ignores ambiguous reports', () => {
  const parse = (...data) => parseReport({ success: true, data }, 'example', '123');
  assert.deepEqual(parse(row), { status: 'Failed', errorCode: '131026' });
  assert.equal(parse({ ...row, phone_number_id: '456' }), null);
  assert.equal(parse(row, row), null);
  assert.equal(parse({ ...row, fast2sms_request_id: 'different' }), null);
  assert.equal(parse({ ...row, status: 'pending' }), null);
  for (const status of ['Delivered', 'Sent', 'Accepted', 'Read']) {
    assert.deepEqual(parse({ request_id: 'example', phone_number_id: 123, status }), { status, errorCode: null });
  }
});

test('daily invoice check isolates gyms, limits calls and protects newer sends', {
  skip: process.env.TEST_LOCAL_MONGO !== 'true'
}, async t => {
  const db = 'wa_reports_' + randomUUID().replaceAll('-', '');
  const gym = new mongoose.Types.ObjectId();
  Object.assign(process.env, { SMSTOKEN: 'fake', INVOICE_PHONE_NUMBER_ID: '123', GYM_ID: String(gym) });
  await mongoose.connect('mongodb://127.0.0.1:27017/' + db, { serverSelectionTimeoutMS: 3000 });
  t.after(async () => {
    if (mongoose.connection.name === db && mongoose.connection.host === '127.0.0.1') await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const create = (id, delivery = 'Accepted', admin = gym) => Invoice.create({
    _id: new mongoose.Types.ObjectId(), admin, number: id, delivery, requestId: id
  });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    const id = url.split('/').pop();
    calls.push(id);
    assert.equal(opts.method ?? 'GET', 'GET');
    if (id === 'timeout') throw Error('timeout');
    if (id === 'race') await Invoice.updateOne({ number: id }, { $set: { requestId: 'new', delivery: 'Sending' } });
    const status = { read: 'read', sent: 'sent', pending: 'accepted', failed: 'failed' }[id] || 'delivered';
    return Response.json({ success: true, data: [{ ...row, fast2sms_request_id: id, status }] });
  });
  for (const id of ['timeout', 'race', 'failed', 'read', 'sent']) await create(id);
  await create('pending', 'Sent');
  await create('done', 'Delivered');
  await create('other', 'Accepted', new mongoose.Types.ObjectId());
  assert.deepEqual(await syncReports(gym), { checked: 5, unavailable: 1 });
  const get = number => Invoice.findOne({ number });
  assert.equal((await get('race')).delivery, 'Sending');
  assert.equal((await get('timeout')).delivery, 'Accepted');
  assert.equal((await get('failed')).delivery, 'Failed');
  assert.equal((await get('failed')).errorCode, '131026');
  assert.equal((await get('read')).delivery, 'Read');
  assert.equal((await get('sent')).delivery, 'Sent');
  assert.equal((await get('pending')).delivery, 'Sent');
  assert.equal(calls.length, 6);
  assert.deepEqual(await syncReports(gym), { checked: 0, unavailable: 0 });
  for (let i = 0; i < 27; i++) await create('batch' + i);
  assert.equal((await syncReports(gym)).checked, 25);
  assert.equal(await Invoice.countDocuments({ admin: gym, delivery: 'Delivered' }), 26);
  assert.equal(calls.length, 31);
});
