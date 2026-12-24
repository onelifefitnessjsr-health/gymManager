import Subscription from '../models/subscription.js';
import Finance from '../models/finance.js';
import Invoice from '../models/invoice.js';

export const pendingOnly = {
  is_approved: false, is_banned: { $ne: true }, enrolledAt: null, subscriptions: { $size: 0 }
};

// Legacy imports and interrupted writes can leave history without a profile reference.
const records = [[Subscription, 'gym_id'], [Finance, 'admin'], [Invoice, 'admin']];

export async function hasHistory(gym, user) {
  const rows = await Promise.all(records.map(([model, key]) => model.exists({ [key]: gym, user })));
  return rows.some(Boolean);
}

export function excludeHistory(gym) {
  return records.flatMap(([model, key]) => [
    { $lookup: {
      from: model.collection.name, localField: '_id', foreignField: 'user', as: 'history',
      pipeline: [{ $match: { [key]: gym } }, { $limit: 1 }, { $project: { _id: 1 } }]
    } },
    { $match: { 'history.0': { $exists: false } } }
  ]);
}
