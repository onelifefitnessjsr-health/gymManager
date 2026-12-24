import Admin from '../models/admin.js';
import { sessionClaims, sessionAccount } from '../utils/token.js';
import { memberPortalEnabled } from './memberPortal.js';

export async function currentUser(req, allowMember = false) {
  const claims = sessionClaims(req);
  if (!claims) return null;
  if (claims.role === 'user') {
    if (!allowMember || !memberPortalEnabled() || claims.gym !== process.env.GYM_ID) return null;
    const member = await sessionAccount(claims, 'name email gym_id');
    return member && { userId: member._id, name: member.name, email: member.email,
      role: 'user', gym_id: member.gym_id };
  }
  const staff = await sessionAccount(claims, 'name email role gym_id gym_name');
  if (!staff) return null;
  const gym = staff.role === 'admin' ? staff :
    await Admin.findOne({ _id: staff.gym_id, role: 'admin' }).select('gym_name').lean();
  if (!gym) return null;
  return { id: staff._id, name: staff.name, email: staff.email, role: staff.role,
    gym_name: gym.gym_name, gym_id: gym._id };
}

export async function authenticate(req, res, next) {
  try {
    req.user = await currentUser(req);
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    return next();
  } catch {
    return res.status(503).json({ success: false, message: 'Authentication unavailable.' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role === 'admin') return next();
  return res.status(403).json({ success: false, message: 'Admin access required' });
}

export function requireManagerOrAdmin(req, res, next) {
  if (['admin', 'manager'].includes(req.user?.role)) return next();
  return res.status(403).json({ success: false, message: 'Manager or Admin access required' });
}
