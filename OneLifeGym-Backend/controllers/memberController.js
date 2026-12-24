import User from '../models/user.js';
import Subscription from '../models/subscription.js';
import mongoose from 'mongoose';
import { assign, prepareAssignment } from '../services/subscriptions.js';
import { memberDetails, uploadMemberPhoto, profileFields, pendingFields } from '../services/memberDetails.js';
import { check, failure, today, DAY, statusFor as getSubscriptionStatus } from '../services/planTerms.js';
import { pendingOnly, hasHistory } from '../services/pendingMembers.js';
import { expiryList } from './subscriptionController.js';
export { addSubscription, updateSubscription, deleteSubscription, getSubscriptions } from './subscriptionController.js';

function getPagination(pageValue, limitValue) {
  const page = Number(pageValue ?? 1);
  const limit = Number(limitValue ?? 10);
  check(Number.isSafeInteger(page) && page > 0 && page <= 100000 &&
    Number.isSafeInteger(limit) && limit > 0, 'Invalid pagination.');
  return { page, limit: Math.min(limit, 100) };
}

const ownedSubscriptions = gym_id => ({
  path: 'subscriptions', match: member => ({ gym_id, user: member._id }),
  options: { sort: { start_date: -1 } }
});

async function findPaginatedMembers(query, filter, page, limit) {
  check(['all', 'active', 'inactive'].includes(filter), 'Invalid member filter.');
  const now = today();
  const gym_id = new mongoose.Types.ObjectId(query.gym_id);
  const lookup = { $lookup: {
    from: Subscription.collection.name, localField: '_id', foreignField: 'user', as: 'subscriptions',
    pipeline: [
      { $match: { gym_id, start_date: { $type: 'date' }, end_date: { $type: 'date' } } },
      { $sort: { start_date: -1, _id: -1 } },
      { $project: { plan: 1, start_date: 1, end_date: 1 } }
    ]
  } };
  const active = { $elemMatch: { start_date: { $lte: now }, end_date: { $gte: now } } };
  // For unfiltered pages, only join plans for the displayed rows.
  const [result] = await User.aggregate([
    { $match: { ...query, gym_id } },
    { $project: { name: 1, image: 1, phone_number: 1, serial_no: 1, updatedAt: 1 } },
    ...(filter === 'all' ? [] : [lookup, { $match: {
      subscriptions: filter === 'active' ? active : { $not: active }
    } }]),
    { $facet: {
      metadata: [{ $count: 'total' }],
      members: [
        { $sort: { updatedAt: -1, _id: -1 } },
        { $skip: (page - 1) * limit }, { $limit: limit },
        ...(filter === 'all' ? [lookup] : [])
      ]
    } }
  ]);
  for (const member of result.members) {
    for (const sub of member.subscriptions) sub.status = getSubscriptionStatus(sub.start_date, sub.end_date, now);
  }
  return { members: result.members, totalMembers: result.metadata[0]?.total || 0 };
}

export async function addMember(req, res) {
  let stage = 'validation';
  try {
    const gym_id = req.user.gym_id;
    const fields = memberDetails(req.body, { required: true });
    await prepareAssignment(gym_id, req.body, req.user.role, true);
    if (req.file) {
      stage = 'photo';
      // Check contacts before sending a photo to storage. The unique indexes still guard concurrent writes.
      for (const [key, label] of [['phone_number', 'Mobile number'], ['email', 'Email']]) {
        if (fields[key]) {
          check(!await User.exists({ gym_id, [key]: fields[key] }), label + ' is already registered at this gym.', 409);
        }
      }
      fields.image = await uploadMemberPhoto(req.file, 3);
    }
    stage = 'profile';
    const member = await User.create({ ...fields, gym_id, processing: true, is_approved: false });
    try {
      stage = 'membership and payment';
      await assign(member, req.body, req.user.role, { approval: true });
    } catch (error) {
      await User.deleteOne({ _id: member._id, gym_id, is_approved: false, processing: true });
      throw error;
    }
    stage = 'enrollment finalization';
    await User.updateOne({ _id: member._id, gym_id }, { $unset: { processing: 1 } });
    res.status(201).json({ success: true });
  } catch (error) { failure(res, error, 'Add member: ' + stage); }
}

// Fixed window only. Never expose pagination, search or profile identifiers here.
export async function recentMembers(req, res) {
  try {
    const gym_id = req.user.gym_id;
    const now = today();
    const members = await User.aggregate([
      { $match: { gym_id, is_approved: true } },
      { $project: { name: 1, image: 1, enrolled: { $ifNull: ['$enrolledAt', '$createdAt'] } } },
      { $sort: { enrolled: -1, _id: -1 } },
      { $limit: 6 },
      { $lookup: {
        from: Subscription.collection.name, localField: '_id', foreignField: 'user', as: 'subscriptions',
        pipeline: [
          { $match: { gym_id } },
          // Prefer active, then the nearest upcoming plan, then the last expired one.
          { $set: { ended: { $lt: ['$end_date', now] },
            nextStart: { $cond: [{ $gt: ['$start_date', now] }, '$start_date', null] } } },
          { $sort: { ended: 1, nextStart: 1, end_date: -1 } },
          { $limit: 1 },
          { $project: { _id: 0, plan: 1, start_date: 1, end_date: 1 } }
        ]
      } },
      { $project: { _id: 0, name: 1, image: 1, subscriptions: 1 } }
    ]);
    for (const member of members) {
      const sub = member.subscriptions[0];
      if (sub) {
        sub.status = getSubscriptionStatus(sub.start_date, sub.end_date, now);
        if (sub.status === 'Active') sub.days_left = (sub.end_date - now) / DAY + 1;
      }
    }
    res.set('Cache-Control', 'no-store').json({ members });
  } catch (error) { failure(res, error); }
}

export const getMembers = (req, res) => listMembers(req, res, false);

export const expiredSubscriptions = (req, res) => expiryList(req, res, true);
export const expiringSoon = (req, res) => expiryList(req, res, false);

export const getMemberById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid member ID' });
    }
    const member = await User.findOne({ _id: req.params.id, gym_id: req.user.gym_id }).select(profileFields).populate(ownedSubscriptions(req.user.gym_id));
    if (!member) return res.sendStatus(404);
    return res.status(200).json({ success: true, member, image: member.image });
  } catch (err) {
    return failure(res, err);
  }
};

export async function updateMember(req, res) {
  try {
    const filter = { _id: req.params.id, gym_id: req.user.gym_id, processing: { $ne: true } };
    const pending = req.user.role === 'manager' || req.body.pendingOnly === 'true';
    if (pending) {
      Object.assign(filter, pendingOnly);
      check(!await hasHistory(req.user.gym_id, filter._id), 'This record is no longer available.', 404);
    }
    const existing = await User.findOne(filter).select('phone_number updatedAt').lean();
    check(existing, 'This record is no longer available.', 404);
    if (req.body.expectedUpdate !== undefined) {
      check(req.body.expectedUpdate === existing.updatedAt?.toISOString(), 'Profile changed. Refresh before editing.', 404);
    }
    // A concurrent edit must not transfer a saved consent to a different mobile.
    filter.updatedAt = existing.updatedAt ?? null;
    const fields = memberDetails(req.body);
    if ('phone_number' in fields && fields.phone_number !== existing.phone_number) fields.whatsappOptIn = false;
    if (req.user.role === 'admin' && ['yes', 'no'].includes(req.body.whatsappConsent)) {
      fields.whatsappOptIn = !!(fields.phone_number ?? existing.phone_number) && req.body.whatsappConsent === 'yes';
    }
    if (req.file) fields.image = await uploadMemberPhoto(req.file, 3);
    check(Object.keys(fields).length, 'No editable profile fields supplied.');
    const changes = { $set: fields };
    if ('phone_number' in fields || 'dob' in fields) changes.$unset = { sessionIds: 1 };
    const edit = User.findOneAndUpdate(filter, changes, { returnDocument: 'after', runValidators: true })
      .select(pending ? pendingFields : profileFields);
    if (!pending) edit.populate(ownedSubscriptions(req.user.gym_id));
    const member = await edit.lean();
    check(member, 'This record is no longer available.', 404);
    res.json({ success: true, member });
  } catch (error) { failure(res, error); }
}

export const searchMembers = (req, res) => listMembers(req, res, true);

async function listMembers(req, res, searching) {
  try {
    const { q, filter = 'all' } = req.query;
    const gymId = req.user.gym_id;
    const { page, limit } = getPagination(req.query.page, req.query.limit);

    // Build the base query
    const query = { gym_id: gymId, is_approved: true };

    // Add search conditions if query exists
    check(q === undefined || (typeof q === 'string' && q.length <= 120), 'Invalid search.');
    if (searching && q && q.trim()) {
      const trimmed = q.trim();
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { name: regex },
        { serial_no: regex },
        { phone_number: regex },
        { gender: new RegExp('^' + escaped + '$', 'i') },
        { address: regex }
      ];
    }

    const { members, totalMembers } = await findPaginatedMembers(query, filter, page, limit);
    const now = today();
    const mapped = members.map(member => {
      const active = member.subscriptions.find(sub => sub.status === 'Active') || null;
      const next = member.subscriptions.findLast(sub => sub.status === 'Upcoming');
      const plan = active || next || member.subscriptions[0];
      let days = null;
      let label = 'No active Plan';
      if (active) {
        days = (active.end_date - now) / DAY + 1;
        label = days + (days === 1 ? ' Day left' : ' Days left');
      } else if (next) {
        days = (next.start_date - now) / DAY;
        label = 'Starts in ' + days + (days === 1 ? ' Day' : ' Days');
      } else if (plan) {
        days = (plan.end_date - now) / DAY;
        label = 'Expired';
      }
      // Keep both public response shapes while sharing the same filter and plan selection.
      return searching
        ? { ...member, planName: plan?.plan, days_left: days, days_left_display: label,
          activeSubscription: active, hasUpcoming: Boolean(next) }
        : { ...member, active_subscription: active, subscription_plan: plan?.plan, days_left: label };
    });
    return res.status(200).json({
      success: true, members: mapped, totalMembers, currentPage: page, filter,
      totalPages: Math.ceil(totalMembers / limit)
    });
  } catch (err) {
    return failure(res, err);
  }
};

