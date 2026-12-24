import User from '../models/user.js';
import Subscription from '../models/subscription.js';
import { today } from '../services/planTerms.js';
import { memberOverview } from '../services/memberOverview.js';

export async function getBirthdaysThisMonth(req, res) {
  try {
    const gym_id = req.user.gym_id;
    const day = today();
    const members = User.find({ gym_id, is_approved: true })
      .select('name image dob age gender gym_time').lean().cursor();
    const { stats, birthdayMembers } = await memberOverview(members, day);
    if (birthdayMembers.length) {
      // Prefer a running plan to a future renewal. Keep histories and birth dates off the client.
      const ids = birthdayMembers.map(member => member._id);
      const plans = await Subscription.aggregate([
        { $match: { gym_id, user: { $in: ids } } },
        { $set: { active: { $and: [{ $lte: ['$start_date', day] }, { $gte: ['$end_date', day] }] } } },
        { $sort: { user: 1, active: -1, start_date: -1 } },
        { $group: { _id: '$user', plan: { $first: '$plan' }, active: { $first: '$active' } } }
      ]);
      const byMember = new Map(plans.map(plan => [String(plan._id), plan]));
      for (const member of birthdayMembers) {
        const subscription = byMember.get(String(member._id));
        member.active = subscription?.active ?? false;
        member.plan = subscription?.plan ?? null;
      }
    }
    res.json({ success: true, stats, birthdayMembers, totalCount: birthdayMembers.length });
  } catch {
    res.status(500).json({ success: false, message: 'Could not load the member overview.' });
  }
}
