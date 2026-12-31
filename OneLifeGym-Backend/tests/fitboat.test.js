import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareSharedPhones } from '../scripts/sharedMemberPhones.js';
import { getSubscriptions, updateSubscription } from '../controllers/subscriptionController.js';
import { userLogin } from '../controllers/authController.js';
import { today, dateLabel, DAY } from '../services/planTerms.js';
import User from '../models/user.js';
import Subscription from '../models/subscription.js';
import Finance from '../models/finance.js';
import { paymentDetails } from '../services/membershipPayment.js';

function response() {
  return {
    code: 200,
    status(code) { this.code = code; return this; },
    set() { return this; },
    json(payload) { this.payload = payload; },
  };
}

test('shared phones preserve unique gym serial and email indexes', async () => {
  const unique = User.schema.indexes().filter(([,o]) => o.unique).map(([key]) => Object.keys(key));
  assert.deepEqual(unique, [['gym_id','serial_no'], ['gym_id','email']]);
  const legacy = { key: { gym_id: 1, phone_number: 1 }, name: 'gym_id_1_phone_number_1', unique: true };
  const calls = [];
  const collection = { indexes: async () => [legacy], dropIndex: async name => calls.push(name) };
  assert.equal(await prepareSharedPhones(collection), 'legacy index present');
  assert.deepEqual(calls, []);
  await prepareSharedPhones(collection, { apply: true });
  assert.deepEqual(calls, [legacy.name]);
  collection.indexes = async () => [{ ...legacy, name: 'custom' }];
  await assert.rejects(prepareSharedPhones(collection, { apply: true }), /Unexpected/);
  assert.equal(calls.length, 1);
});

test('ambiguous phone and birth date cannot resolve to a member login', async t => {
  const previous = process.env.GYM_ID;
  process.env.GYM_ID = '123456789012345678901234';
  t.after(() => {
    if (previous === undefined) delete process.env.GYM_ID;
    else process.env.GYM_ID = previous;
  });
  t.mock.method(User, 'find', () => ({ limit: () => [{}, {}] }));
  const res = response();
  await userLogin({ body: { phone: '9000000001', dob:'1999-01-01' } }, res);
  assert.equal(res.code, 401);
});

test('imported amount includes registration once and expired history has no invented payment', async t => {
  const now = today();
  const active = { _id:'a', source:'fitboat', start_date:now, end_date:now,
    price:2500, discount:200, amount:2300, registrationFee:500 };
  const expired = { _id:'b', source:'fitboat', start_date:new Date(+now-2*DAY), end_date:new Date(+now-DAY) };
  const query = rows => ({
    sort() { return this; }, select() { return this; }, limit() { return this; }, lean: async () => rows,
  });
  t.mock.method(Subscription, 'find', q => query(q.end_date ? [active] : [active,expired]));
  t.mock.method(Subscription, 'findOne', () => query(active));
  t.mock.method(Finance, 'find', () => query([]));
  const res = response();
  await getSubscriptions({ params:{userId:'u'}, user:{gym_id:'g'}, query:{} }, res);
  assert.equal(res.code, 200);
  assert.equal(res.payload.subscriptions[0].totalAmount, 2800);
  assert.equal(res.payload.subscriptions[0].payment, null);
  assert.equal(res.payload.subscriptions[1].totalAmount, null);
  assert.equal(res.payload.renewalStart, dateLabel(new Date(+now+DAY)));
});

test('imported Paytm income includes the fee once and preserves the transaction date', async t => {
  const now = today();
  const id = () => new User.base.Types.ObjectId();
  const sub = { _id:id(), source:'fitboat', start_date:now, end_date:now, amount:2300, registrationFee:500 };
  const payment = new Finance({ admin:id(), user:id(), subscription:sub._id, method:'paytm',
    amount:2800, date:new Date('2026-12-01T00:10:00+05:30') });
  await payment.validate();
  assert.throws(() => paymentDetails({paymentMethod:'paytm'}, 'admin', false));
  const query = rows => ({
    sort() { return this; }, select() { return this; }, limit() { return this; }, lean: async () => rows,
  });
  t.mock.method(Subscription,'find', () => query([sub]));
  t.mock.method(Subscription,'findOne', () => query(sub));
  t.mock.method(Finance,'find', () => query([payment]));
  const res = response();
  await getSubscriptions({ params:{userId:payment.user}, user:{gym_id:payment.admin}, query:{} }, res);
  assert.equal(res.payload.subscriptions[0].totalAmount,2800);
  assert.deepEqual(res.payload.subscriptions[0].payment, { method:'paytm', date:payment.date });
});

test('FitBoat date corrections preserve amounts, reject overlap and skip the ledger', async t => {
  const member = new User();
  const now = today();
  const sub = new Subscription({ user:member._id, source:'fitboat', updatedAt:now, end_date:now });
  member.subscriptions.push(sub._id);
  t.mock.method(Subscription,'findOne', () => ({ select:async () => sub, lean:async () => sub }));
  t.mock.method(User,'findOneAndUpdate', async () => member);
  t.mock.method(User,'updateOne', async () => ({}));
  const writes = t.mock.method(Subscription,'updateOne', async () => ({matchedCount:1}));
  const ledger = t.mock.method(Finance,'updateOne', async () => ({}));
  let overlap = false;
  t.mock.method(Subscription,'exists', async () => overlap);
  const request = async fields => {
    const res = response();
    await updateSubscription({ user:{gym_id:'g'}, params:{ subscriptionId:sub.id },
      body:{ updatedAt:now.toISOString(), start_date:dateLabel(now), end_date:dateLabel(now), ...fields } }, res);
    return res.code;
  };
  assert.equal(await request({}),200);
  assert.equal(await request({discount:0}),400);
  overlap = true;
  assert.equal(await request({}),409);
  assert.equal(writes.mock.callCount(),1);
  assert.equal(writes.mock.calls[0].arguments[1].$set.amount,undefined);
  assert.equal(ledger.mock.callCount(),0);
});
