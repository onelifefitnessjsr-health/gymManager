import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import Subscription from '../models/subscription.js';
import { check, failure, today } from '../services/planTerms.js';
import { uploadMemberPhoto } from '../services/memberDetails.js';

const missing = { $in: ['', null] };
const eligible = gym_id => ({ gym_id, is_approved: true, is_banned: { $ne: true }, processing: { $ne: true } });
function current(gym_id) {
  const day = today();
  return { gym_id, start_date: { $lte: day }, end_date: { $gte: day } };
}

// A member with overlapping active terms still counts once.
function activeMembers(gym, filter = {}) {
  return [
    { $match: { ...eligible(gym), ...filter } },
    { $lookup: { from: Subscription.collection.name, localField: '_id', foreignField: 'user',
      pipeline: [{ $match: current(gym) }, { $limit: 1 }, { $project: { _id: 1 } }], as: 'active' } },
    { $match: { 'active.0': { $exists: true } } }
  ];
}

export async function photoProgress(req, res) {
  try {
    const [stats] = await User.aggregate([
      ...activeMembers(req.user.gym_id),
      { $group: { _id: null, total: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: [{ $ifNull: ['$image', ''] }, ''] }, 0, 1] } } } }
    ]);
    res.json({ total: stats?.total ?? 0, completed: stats?.completed ?? 0 });
  } catch (error) { failure(res, error); }
}

const audience = 'manager-photo';
export async function searchPhotos(req, res) {
  try {
    const name = req.body?.name;
    check(typeof name === 'string' && Object.keys(req.body).length === 1 && name.length <= 120 &&
      /^[\p{L}\p{M} .’'-]+$/u.test(name) && (name.match(/\p{L}/gu) || []).length >= 3,
      'Enter at least three letters of the member’s name.');
    const { gym_id, id } = req.user;
    const pattern = name.trim().replace(/\./g, '\\.');
    const rows = await User.aggregate([
      ...activeMembers(gym_id, { image: missing, name: { $regex: pattern, $options: 'i' } }),
      { $sort: { name: 1, _id: 1 } }, { $limit: 6 },
      { $project: { name: 1, phone_number: 1, dob: 1, updatedAt: 1 } }
    ]);
    // Only issue an upload selection for a match returned to this manager.
    res.json({ more: rows.length > 5, rows: rows.slice(0, 5).map(row => ({
      name: row.name, mobile: row.phone_number || null, dob: row.dob || null, status: 'Active',
      selection: jwt.sign({ member: row._id, gym: gym_id, version: row.updatedAt ?? null },
        process.env.JWT_SECRET, { audience, subject: String(id), expiresIn: '10m', algorithm: 'HS256' })
    })) });
  } catch (error) { failure(res, error); }
}

export async function addPhoto(req, res) {
  try {
    check(req.file && typeof req.body?.selection === 'string' && Object.keys(req.body).length === 1,
      'Choose a member and a photo only.');
    const { gym_id, id } = req.user;
    let selected;
    try {
      selected = jwt.verify(req.body.selection, process.env.JWT_SECRET, {
        audience, subject: String(id), algorithms: ['HS256']
      });
    } catch { /* Expired or invalid selection. */ }
    check(selected?.gym === String(gym_id), 'Search again to confirm the member.', 403);
    const filter = { ...eligible(gym_id), _id: selected.member, image: missing, updatedAt: selected.version };
    const unavailable = 'This profile changed or is no longer eligible. Search again.';
    const active = () => Subscription.exists({ ...current(gym_id), user: selected.member });
    check(await User.exists(filter) && await active(), unavailable, 409);
    const image = await uploadMemberPhoto(req.file, 3);
    check(await active(), unavailable, 409);
    // A concurrent admin edit or upload must always win over a stale selection.
    const result = await User.updateOne(filter, { $set: { image } });
    check(result.modifiedCount === 1, unavailable, 409);
    res.json({ success: true });
  } catch (error) { failure(res, error); }
}
