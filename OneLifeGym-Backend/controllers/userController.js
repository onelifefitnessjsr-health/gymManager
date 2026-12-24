import { sessionAccount, sessionClaims } from '../utils/token.js';
import Subscription from '../models/subscription.js';
import { failure, statusFor, today } from '../services/planTerms.js';

const profile = 'name image serial_no email phone_number dob gender address gym_time gym_id';
const terms = 'plan start_date end_date duration unit extra_days price discount amount registrationFee';

async function ownAccount(req, fields) {
  const claims = sessionClaims(req);
  if (claims?.role !== 'user' || claims.gym !== process.env.GYM_ID) return null;
  return sessionAccount(claims, fields);
}

export async function getUserDetails(req, res) {
  try {
    const user = await ownAccount(req, profile);
    if (!user) return res.sendStatus(401);
    const subscription = await Subscription.findOne({ user: user._id, gym_id: user.gym_id,
      end_date: { $gte: today() } }).select(terms).sort({ start_date: 1 }).lean();
    if (subscription) subscription.status = statusFor(subscription.start_date, subscription.end_date);
    res.json({ user, subscription });
  } catch (error) { failure(res, error); }
}

export async function getUserSubscriptions(req, res) {
  try {
    const user = await ownAccount(req, 'gym_id');
    if (!user) return res.sendStatus(401);
    const subscriptions = await Subscription.find({ user: user._id, gym_id: user.gym_id })
      .select(terms).sort({ start_date: -1 }).limit(500).lean();
    for (const sub of subscriptions) sub.status = statusFor(sub.start_date, sub.end_date);
    res.json({ subscriptions });
  } catch (error) { failure(res, error); }
}
