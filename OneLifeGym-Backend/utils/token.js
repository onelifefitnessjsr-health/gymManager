import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import Admin from '../models/admin.js';
import Manager from '../models/manager.js';
import User from '../models/user.js';

const cookieOptions = { httpOnly: true, secure: true, sameSite: 'none', path: '/' };
const models = { admin: Admin, manager: Manager, user: User };
const idPattern = /^[a-f0-9]{24}$/;
const verification = { algorithms: ['HS256'], issuer: 'one-life-api', audience: 'one-life-web', maxAge: '5d' };

export function sessionClaims(req) {
  const token = req.cookies?.ZM_Cookie;
  if (typeof token !== 'string' || token.length > 2048) return null;
  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET, verification);
    if (typeof claims.role !== 'string' || !Object.hasOwn(models, claims.role) ||
        typeof claims.id !== 'string' || !idPattern.test(claims.id) || typeof claims.gym !== 'string' ||
        !idPattern.test(claims.gym) || typeof claims.jti !== 'string' ||
        !/^[a-f0-9-]{36}$/.test(claims.jti) || !Number.isInteger(claims.exp) ||
        (req.gymId && claims.gym !== req.gymId)) return null;
    return claims;
  } catch { return null; }
}

function accountScope({ id, gym, role }) {
  if (role === 'admin') return { _id: gym, role };
  return { _id: id, gym_id: gym, ...(role === 'manager'
    ? { role } : { is_approved: true, is_banned: false }) };
}

export async function sessionAccount(claims, fields) {
  if (claims.role === 'admin' && claims.id !== claims.gym) return null;
  return models[claims.role].findOne({ ...accountScope(claims), sessionIds: claims.jti })
    .select(fields).lean();
}

// The password comparison and this conditional write must refer to the same credentials.
export async function startSession(account, role, res) {
  const id = String(account._id);
  const gym = role === 'admin' ? id : String(account.gym_id);
  const jti = randomUUID();
  const token = jwt.sign({ id, gym, role }, process.env.JWT_SECRET, {
    algorithm: 'HS256', issuer: verification.issuer, audience: verification.audience,
    expiresIn: '5d', jwtid: jti
  });
  const filter = accountScope({ id, gym, role });
  if (role === 'user') Object.assign(filter, { dob: account.dob, phone_number: account.phone_number });
  else filter.password = account.password;
  const result = await models[role].updateOne(filter,
    { $push: { sessionIds: { $each: [jti], $slice: -20 } } }, { timestamps: false });
  if (!result.modifiedCount) return false;
  res.cookie('ZM_Cookie', token, { ...cookieOptions, maxAge: 5 * 86400000 });
  return true;
}

export async function endSession(req, res) {
  const claims = sessionClaims(req);
  if (claims) await models[claims.role].updateOne(accountScope(claims),
    { $pull: { sessionIds: claims.jti } }, { timestamps: false });
  res.clearCookie('ZM_Cookie', cookieOptions);
}
