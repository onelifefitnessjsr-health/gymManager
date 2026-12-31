import Subscription from '../models/subscription.js';
import { issueInvoice } from '../services/invoices.js';
import { afterPayment } from '../services/invoiceDelivery.js';
import Finance from '../models/finance.js';
import User from '../models/user.js';
import { assign, ensureAvailable, withMember } from '../services/subscriptions.js';
import { activePlan, check, dateLabel, failure, parseDay, statusFor, subscriptionTerms, today, DAY } from '../services/planTerms.js';
import { paymentDetails, totalPaid } from '../services/membershipPayment.js';

export async function addSubscription(req, res) {
  try {
    const sub = await withMember({ _id: req.params.userId, gym_id: req.user.gym_id, is_approved: true },
      member => assign(member, req.body, req.user.role));
    res.status(201).json({ success: true, subscription: sub });
  } catch (error) { failure(res, error); }
}

export async function getSubscriptions(req, res) {
  try {
    const member = { user: req.params.userId, gym_id: req.user.gym_id };
    check(!req.query.filter || ['all', 'expired', 'current', 'upcoming'].includes(req.query.filter),
      'Invalid subscription filter.');
    const query = { ...member };
    const now = today();
    if (req.query.filter === 'expired') query.end_date = { $lt: now };
    if (req.query.filter === 'current') {
      query.start_date = { $lte: now };
      query.end_date = { $gte: now };
    }
    if (req.query.filter === 'upcoming') query.start_date = { $gt: now };
    // Renewal choices must be independent of the open history filter.
    const [subscriptions, latest, periods] = await Promise.all([
      Subscription.find(query).sort({ start_date: -1 }).limit(500).lean(),
      Subscription.findOne(member).sort({ end_date: -1 }).select('end_date').lean(),
      Subscription.find({ ...member, end_date: { $gte: now } })
        .sort({ start_date: 1 }).limit(2).select('start_date end_date').lean(),
    ]);
    const payments = subscriptions.length ? await Finance.find({
      admin: member.gym_id, user: member.user, type: 'income', subscription: { $in: subscriptions.map(sub => sub._id) },
    }).select('subscription amount method date -_id').lean() : [];
    const paymentBySubscription = new Map(payments.map(payment => [String(payment.subscription), payment]));
    for (const sub of subscriptions) {
      const payment = paymentBySubscription.get(String(sub._id));
      sub.status = statusFor(sub.start_date, sub.end_date, now);
      sub.totalAmount = payment?.amount ?? (Number.isFinite(sub.amount) ? totalPaid(sub) : null);
      sub.payment = payment ? { method: payment.method, date: payment.date } : null;
    }
    const current = periods.find(period => period.start_date <= now);
    const upcoming = periods.find(period => period.start_date > now);
    res.set('Cache-Control', 'private, no-store').json({
      success: true, subscriptions, latestEnd: latest?.end_date,
      renewalStart: current ? dateLabel(new Date(+current.end_date + DAY)) : null,
      upcomingStart: upcoming ? dateLabel(upcoming.start_date) : null,
    });
  } catch (error) { failure(res, error); }
}

async function changeSubscription(req, res, work) {
  try {
    const filter = { _id: req.params.subscriptionId, gym_id: req.user.gym_id };
    const found = await Subscription.findOne(filter).select('user');
    check(found, 'Subscription not found.', 404);
    await withMember({ _id: found.user, gym_id: filter.gym_id, is_approved: true }, async member => {
      filter.user = member._id;
      const sub = await Subscription.findOne(filter).lean();
      check(sub, 'Subscription not found.', 404);
      check(member.subscriptions?.some(id => id.equals(sub._id)),
        'Subscription is not linked to this member. Review the record.', 409);
      await work(member, sub, filter);
    });
    res.json({ success: true });
  } catch (error) { failure(res, error); }
}

export function updateSubscription(req, res) {
  return changeSubscription(req, res, async (member, sub, filter) => {
    check(req.body.updatedAt === sub.updatedAt.toISOString(), 'Subscription changed. Reopen it to edit.', 409);
    // Imported snapshots have no Finance entry. Preserve their original monetary terms.
    if (sub.source === 'fitboat') {
      check(Object.keys(req.body).every(key => ['updatedAt', 'start_date', 'end_date'].includes(key)),
        'Only dates can be changed for imported subscriptions.');
      const start_date = parseDay(req.body.start_date);
      const end_date = parseDay(req.body.end_date);
      check(end_date >= start_date, 'Expiry must be on or after the start date.');
      await ensureAvailable(member, { start_date, end_date }, sub._id);
      const now = today();
      const saved = await Subscription.updateOne({ ...filter, updatedAt: sub.updatedAt }, { $set: {
        start_date, end_date, status: statusFor(start_date, end_date, now),
        days_left: Math.max(0, (end_date - Math.max(+start_date, +now)) / DAY + 1),
        ...(+end_date !== +sub.end_date && { reminderSent: false, messageSent: false }),
      } });
      check(saved.matchedCount, 'Subscription changed. Reopen it to edit.', 409);
      return;
    }
    // Keeping the original snapshot must work even if the catalog entry is archived.
    const plan = req.body.planId ? await activePlan(member.gym_id, req.body) :
      { ...sub, _id: sub.planId, name: sub.plan };
    const startDate = dateLabel(sub.start_date);
    const extraDays = sub.extra_days ?? 0;
    const { start_date = startDate, extra_days = extraDays } = req.body;
    // Edits to payment details must keep the recorded validity of older plans.
    const keepsValidity = !req.body.planId && start_date === startDate && Number(extra_days) === extraDays;
    const terms = subscriptionTerms(plan, {
      start_date: startDate, discount: sub.discount, extra_days: extraDays,
      ...(keepsValidity && sub.end_date && { end_date: dateLabel(sub.end_date) }), ...req.body,
    }, 'admin');
    await ensureAvailable(member, terms, sub._id);
    const reset = +sub.end_date === +terms.end_date ? {} : { reminderSent: false, messageSent: false };
    const payment = sub.source === 'self_registration' ? paymentDetails(req.body, 'admin', false) : null;
    const amount = totalPaid({ amount: terms.amount, registrationFee: sub.registrationFee });
    const saved = await Subscription.updateOne({ ...filter, updatedAt: sub.updatedAt },
      { $set: { ...terms, ...reset, ...(payment && { source: 'staff' }) } });
    check(saved.matchedCount, 'Subscription changed. Reopen it to edit.', 409);
    try {
      if (payment) {
        const record = await Finance.create({ subscription: sub._id, admin: member.gym_id, user: member._id, type: 'income',
          planId: terms.planId, version: terms.version, plan: terms.plan, amount, method: payment.method, date: payment.date,
          description: 'Subscription payment for ' + terms.plan, category: 'Subscription' });
        try {
          await issueInvoice(member, { ...sub, ...terms }, record);
        } catch (error) {
          await Finance.deleteOne({ _id: record._id, admin: member.gym_id });
          throw error;
        }
      } else {
        const result = await Finance.updateOne({ subscription: sub._id, admin: member.gym_id, user: member._id },
          { $set: { planId: terms.planId, version: terms.version, plan: terms.plan, amount,
            description: 'Subscription payment for ' + terms.plan } });
        check(result.matchedCount, 'Payment record missing. Review this subscription.', 409);
      }
    } catch (error) {
      await Subscription.replaceOne(filter, sub, { timestamps: false });
      throw error;
    }
    if (payment) await afterPayment(member.gym_id, { ...sub, ...terms }, req.user.role, req.body, true);
  });
}

export function deleteSubscription(req, res) {
  return changeSubscription(req, res, async (member, sub, filter) => {
    const payment = { subscription: sub._id, admin: member.gym_id, user: member._id };
    const expectsPayment = sub.source !== 'self_registration' &&
      (sub.source !== 'fitboat' || Number.isFinite(sub.amount));
    if (expectsPayment) {
      check(await Finance.exists(payment), 'Payment record missing. Review this subscription.', 409);
    }
    const removed = await User.updateOne({ _id: member._id, gym_id: member.gym_id, subscriptions: sub._id },
      { $pull: { subscriptions: sub._id } });
    check(removed.modifiedCount, 'Membership changed. Refresh and try again.', 409);
    try {
      const deleted = await Subscription.deleteOne({ ...filter, updatedAt: sub.updatedAt });
      check(deleted.deletedCount, 'Subscription changed. Refresh and try again.', 409);
      const paid = await Finance.deleteOne(payment);
      check(paid.deletedCount || !expectsPayment, 'Payment record missing. Review this subscription.', 409);
    } catch (error) {
      await Subscription.updateOne(filter, { $setOnInsert: sub }, { upsert: true });
      await User.updateOne({ _id: member._id, gym_id: member.gym_id }, { $addToSet: { subscriptions: sub._id } });
      throw error;
    }
  });
}

export async function expiryList(req, res, expired) {
  try {
    const gym_id = req.user.gym_id;
    const now = today();
    const end = expired ? { $lt: now } : { $gte: now, $lte: new Date(+now + 10 * DAY) };
    const manager = req.user.role === 'manager';
    const offset = Number(req.query.offset ?? 0);
    check(Number.isSafeInteger(offset) && offset >= 0 && offset <= 10000000, 'Invalid offset.');
    const rows = await Subscription.aggregate([
      { $match: { gym_id } },
      { $sort: { end_date: -1 } },
      { $group: { _id: '$user', latest: { $first: '$$ROOT' } } },
      { $match: { 'latest.end_date': end, 'latest.start_date': { $lte: now } } },
      { $sort: { 'latest.end_date': expired ? -1 : 1, _id: 1 } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'member',
        pipeline: [{ $match: { gym_id, is_approved: true } }, { $project: manager ? { name: 1, image: 1 } : { name: 1, image: 1, phone_number: 1, serial_no: 1 } }] } },
      { $unwind: '$member' },
      // Apply the page boundary only after excluding orphaned or unapproved records.
      { $skip: offset }, { $limit: 100 },
      { $project: { _id: 0, 'member.name': 1, 'member.image': 1, 'latest.plan': 1,
        'latest.start_date': 1, 'latest.end_date': 1, 'latest.duration': 1, 'latest.unit': 1,
        ...(manager ? {} : { 'member._id': 1, 'member.phone_number': 1, 'member.serial_no': 1 }) } }
    ]);
    const members = rows.map(({ member, latest }) => ({
      ...member, subscriptions: [{ ...latest, status: expired ? 'Expired' : 'Active' }],
      days_left: (latest.end_date - now) / DAY, subscription_plan: latest.plan
    }));
    res.set('Cache-Control', 'no-store').json({ success: true, [expired ? 'expiredSubscriptions' : 'expiringSoon']: members });
  } catch (error) { failure(res, error); }
}
