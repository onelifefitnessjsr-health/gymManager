import Plan from '../models/plan.js';
import Admin from '../models/admin.js';
import Subscription from '../models/subscription.js';
import { check, failure, planFields, today } from '../services/planTerms.js';

const fields = 'name duration unit price description version public status';
export async function listPlans(req, res) {
  try {
    res.set('Cache-Control', 'no-store');
    let gym_id = req.user ? req.user.gym_id : process.env.GYM_ID;
    // A local installation can have a single owner before GYM_ID is configured.
    if (!req.user && !gym_id && process.env.NODE_ENV === 'development' && !process.env.VERCEL &&
        ['localhost', '127.0.0.1'].includes(Admin.db.host)) {
      const owners = await Admin.find({ role: 'admin' }).select('_id').limit(2).lean();
      if (owners.length === 1) gym_id = owners[0]._id;
    }
    check(gym_id && /^[a-f0-9]{24}$/i.test(String(gym_id)), 'Membership plans are not configured.', 503);
    const admin = req.user?.role === 'admin';
    const filter = { gym_id };
    if (!admin || req.query.active === 'true') filter.status = 'active';
    if (!req.user) filter.public = true;
    const cursor = req.query.after;
    if (cursor) {
      check(/^[a-f0-9]{24}$/i.test(cursor), 'Invalid page cursor.');
      filter._id = { $gt: cursor };
    }
    const catalog = admin && !filter.status;
    const plans = await Plan.find(filter).select(catalog ? fields + ' createdAt updatedAt' : fields).sort({ _id: 1 }).limit(101).lean();
    const more = plans.length > 100;
    if (more) plans.pop();
    if (catalog && plans.length) {
      const now = today();
      const counts = await Subscription.aggregate([
        { $match: { gym_id, planId: { $in: plans.map(p => p._id) }, start_date: { $lte: now }, end_date: { $gte: now } } },
        { $group: { _id: { plan: '$planId', member: '$user' } } },
        { $group: { _id: '$_id.plan', total: { $sum: 1 } } }
      ]);
      for (const p of plans) p.activeMembers = counts.find(c => c._id.equals(p._id))?.total || 0;
    }
    res.json({ plans, after: more ? plans.at(-1)._id : null });
  } catch (error) { failure(res, error); }
}

export async function createPlan(req, res) {
  try {
    const data = planFields(req.body);
    check(data.status !== 'archived', 'Create an active or paused plan.');
    const plan = await Plan.create({ ...data, gym_id: req.user.gym_id });
    res.status(201).json({ id: plan._id });
  } catch (error) { planError(res, error); }
}

export async function updatePlan(req, res) {
  try {
    const filter = { _id: req.params.id, gym_id: req.user.gym_id };
    const previous = await Plan.findOne(filter).select(fields + ' -_id').lean();
    check(previous, 'Plan not found.', 404);
    const next = planFields({ ...previous, ...req.body });
    check(previous.version === req.body.version, 'Plan changed. Review the latest version.', 409);
    const result = await Plan.updateOne({ ...filter, version: previous.version },
      { $set: next, $inc: { version: 1 }, $push: { history: { ...previous, changedAt: new Date() } } });
    check(result.modifiedCount, 'Plan changed. Review the latest version.', 409);
    res.json({ success: true });
  } catch (error) { planError(res, error); }
}
function planError(res, error) {
  if (error.code === 11000) return res.status(409).json({ message: 'That name is already in use. Check archived plans too.' });
  failure(res, error);
}
