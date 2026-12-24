import mongoose from 'mongoose';
import Subscription from '../models/subscription.js';
import User from '../models/user.js';
import { today, DAY, dateLabel } from '../services/planTerms.js';
import { enabledFor, notifyOnce } from '../services/whatsappService.js';

async function dispatch(sub, reminder) {
  const { gym_id, user, end_date } = sub;
  const [member, continued] = await Promise.all([
    User.findOne({ _id: user, gym_id, is_approved: true, processing: { $ne: true } })
      .select('name gym_id serial_no phone_number is_approved is_banned whatsappOptIn').lean(),
    Subscription.exists({ gym_id, user, _id: { $ne: sub._id },
      start_date: { $lte: new Date(+end_date + DAY) }, end_date: { $gt: end_date } })
  ]);
  if (!member || continued) return ['Skipped'];
  const events = reminder ? ['reminder', 'adminReminder'] : ['expired', 'adminExpired'];
  const memberFlag = reminder ? 'reminderSent' : 'messageSent';
  const results = await Promise.allSettled(events.map((event, index) =>
    index === 0 && sub[memberFlag] ? 'Skipped' : notifyOnce(sub, event, member, {}, dateLabel(end_date))));
  if (results[0].value === 'Accepted') {
    await Subscription.updateOne({ _id: sub._id, gym_id, end_date }, { $set: { [memberFlag]: true } }, { timestamps: false });
  }
  return results.map(result => result.value || 'Failed');
}

// Both dates are inclusive gym-calendar labels. Do not replay old expiries
// when notifications are first enabled or a job runs more than once.
export async function runSubscriptionJob(now = today()) {
  const gym_id = process.env.GYM_ID;
  const counts = { Accepted: 0, Rejected: 0, Unknown: 0, Duplicate: 0, Skipped: 0, Failed: 0 };
  if (!mongoose.isObjectIdOrHexString(gym_id)) return counts;
  await Subscription.updateMany({ gym_id, status: 'Upcoming', start_date: { $lte: now }, end_date: { $gte: now } },
    { $set: { status: 'Active' } }, { timestamps: false });
  await Subscription.updateMany({ gym_id, status: { $ne: 'Expired' }, end_date: { $lt: now } },
    { $set: { status: 'Expired' } }, { timestamps: false });

  const dates = [];
  if (enabledFor(gym_id, 'expired') || enabledFor(gym_id, 'adminExpired')) dates.push(new Date(+now - DAY));
  if (enabledFor(gym_id, 'reminder') || enabledFor(gym_id, 'adminReminder')) dates.push(new Date(+now + 3 * DAY));
  if (!dates.length) return counts;
  const cursor = Subscription.find({ gym_id, start_date: { $lte: now }, end_date: { $in: dates } })
    .select('user gym_id plan end_date reminderSent messageSent').lean().cursor({ batchSize: 50 });
  await cursor.eachAsync(async sub => {
    try {
      for (const status of await dispatch(sub, sub.end_date > now)) counts[status]++;
    } catch { counts.Failed++; }
  }, { parallel: 4 });
  return counts;
}
