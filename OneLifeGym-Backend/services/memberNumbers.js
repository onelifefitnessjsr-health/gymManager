import mongoose from 'mongoose';
import Admin from '../models/admin.js';
import User from '../models/user.js';
import { check } from './planTerms.js';

// Run after importing preserved member IDs and before opening onboarding.
// $max also makes initialization safe when several staff enroll at once.
export async function syncMemberNumbers(gymId) {
  const [row] = await User.aggregate([
    { $match: { gym_id: new mongoose.Types.ObjectId(gymId), serial_no: /^\d+$/ } },
    { $group: { _id: null, highest: { $max: { $toDouble: '$serial_no' } } } },
  ]);
  const highest = row?.highest ?? 0;
  check(Number.isSafeInteger(highest) && highest < Number.MAX_SAFE_INTEGER,
    'Review the imported member numbers before adding members.', 409);
  await Admin.updateOne({ _id: gymId }, { $max: { lastMemberNumber: highest } });
}

export async function nextMemberNumber(gymId) {
  const gym = await Admin.findById(gymId).select('+lastMemberNumber');
  check(gym, 'Gym is unavailable.', 404);
  if (gym.lastMemberNumber == null) await syncMemberNumbers(gym._id);
  const updated = await Admin.findOneAndUpdate(
    { _id: gym._id, lastMemberNumber: { $lt: Number.MAX_SAFE_INTEGER } },
    { $inc: { lastMemberNumber: 1 } }, { returnDocument: 'after' }
  ).select('+lastMemberNumber');
  check(updated, 'No member numbers are available.', 409);
  return String(updated.lastMemberNumber);
}
