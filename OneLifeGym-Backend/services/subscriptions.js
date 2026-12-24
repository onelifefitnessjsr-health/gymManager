import { issueInvoice } from './invoices.js';
import { afterPayment } from './invoiceDelivery.js';
import Invoice from '../models/invoice.js';
import User from '../models/user.js';
import Subscription from '../models/subscription.js';
import Finance from '../models/finance.js';
import { activePlan, check, subscriptionTerms, today, DAY } from './planTerms.js';
import { pendingOnly, hasHistory } from './pendingMembers.js';
import { nextMemberNumber } from './memberNumbers.js';
import { paymentDetails, totalPaid } from './membershipPayment.js';

// Standalone local MongoDB has no transactions. Claim the member before writing,
// compensate failed inserts and publish the approval only after all writes succeed.
export async function withMember(filter, work) {
  const member = await User.findOneAndUpdate({ ...filter, processing: { $ne: true } },
    { $set: { processing: true } }, { timestamps: false });
  check(member, 'Record unavailable or already processed. Refresh and try again.', 409);
  try {
    return await work(member);
  } finally {
    await User.updateOne({ _id: member._id, gym_id: member.gym_id }, { $unset: { processing: 1 } }, { timestamps: false });
  }
}

export async function ensureAvailable(member, terms, exclude) {
  const overlap = await Subscription.exists({
    user: member._id, gym_id: member.gym_id, ...(exclude && { _id: { $ne: exclude } }),
    start_date: { $lte: terms.end_date }, end_date: { $gte: terms.start_date }
  });
  check(!overlap, 'This period overlaps another subscription. Choose a different start date.', 409);
}

export async function prepareAssignment(gymId, input, role, firstMembership) {
  check(role === 'admin' || (role === 'manager' && firstMembership),
    'Only admins can renew memberships.', 403);
  const plan = await activePlan(gymId, input);
  return {
    terms: subscriptionTerms(plan, input, role),
    payment: paymentDetails(input, role, firstMembership),
  };
}

export async function assign(member, input, role, { approval = false } = {}) {
  const gym_id = member.gym_id;
  if (approval) {
    check(!member.is_approved && !member.is_banned && !member.enrolledAt && !member.subscriptions?.length &&
      !await hasHistory(gym_id, member._id),
      'This record has membership history. Review it before proceeding.', 409);
  }
  const { terms, payment: { method, date, registrationFee } } = await prepareAssignment(gym_id, input, role, approval);
  if (input.startMode === 'afterCurrent') {
    const now = today();
    const previousDay = new Date(+terms.start_date - DAY);
    const valid = !approval && previousDay >= now && await Subscription.exists({
      gym_id, user: member._id, start_date: { $lte: now }, end_date: previousDay,
    });
    check(valid, 'The current subscription changed. Reopen Add / Renew to review the start date.', 409);
  }
  await ensureAvailable(member, terms);
  const serial_no = approval ? member.serial_no || await nextMemberNumber(gym_id) : undefined;
  const sub = await Subscription.create({ ...terms, registrationFee, gym_id, user: member._id, source: 'staff' });
  try {
    const payment = await Finance.create({ admin: gym_id, user: member._id, subscription: sub._id,
      planId: sub.planId, version: sub.version, type: 'income', amount: totalPaid(sub), method, date,
      description: 'Subscription payment for ' + sub.plan, plan: sub.plan, category: 'Subscription' });
    await issueInvoice(member, sub, payment, serial_no, approval ? 'welcome' : 'renewed');
    const changes = {};
    if (approval) Object.assign(changes, { is_approved: true, serial_no, enrolledAt: new Date() });
    if (role === 'admin' && input.whatsappConsent === 'yes' && member.phone_number) changes.whatsappOptIn = true;
    if (role === 'admin' && input.whatsappConsent === 'no') changes.whatsappOptIn = false;
    const result = await User.updateOne({ _id: member._id, gym_id, is_approved: !approval, processing: true,
      ...(approval && pendingOnly) },
      { $push: { subscriptions: sub._id }, $set: changes, ...(approval && { $unset: { requestedPlan: 1 } }) });
    check(result.modifiedCount, 'This membership has changed. Refresh and try again.', 409);
  } catch (error) {
    await Promise.all([Invoice.deleteOne({ admin: gym_id, _id: sub._id }), Finance.deleteOne({ admin: gym_id, subscription: sub._id }),
      Subscription.deleteOne({ gym_id, _id: sub._id })]);
    throw error;
  }
  await afterPayment(gym_id, sub, role, input, approval);
  return sub;
}

