import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import mongoose from 'mongoose';

const limits = mongoose.model('RequestLimit', new mongoose.Schema({
  _id: String, count: Number, expiresAt: { type: Date, expires: 0 }
}, { versionKey: false }));

function source(req) {
  const ip = process.env.VERCEL && req.get('x-vercel-forwarded-for');
  return ip && isIP(ip) ? ip : req.socket.remoteAddress;
}

// Shared MongoDB counters also cover concurrent serverless instances.
// Do not store raw addresses, phone numbers or login names here.
export function limitRequests(group, maximum, minutes, identity = source) {
  const windowMs = minutes * 60000;
  return async (req, res, next) => {
    try {
      const value = identity(req);
      if (typeof value !== 'string' || !value.trim() || value.length > 254) return next();
      const now = Date.now();
      const until = now - now % windowMs + windowMs;
      const _id = createHmac('sha256', process.env.JWT_SECRET)
        .update(JSON.stringify(['limit', group, until, value.trim().toLowerCase()])).digest('hex');
      const row = await limits.findOneAndUpdate({ _id },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(until) } },
        { upsert: true, returnDocument: 'after' }).lean();
      if (row.count > maximum) {
        res.set('Retry-After', String(Math.ceil((until - now) / 1000)));
        return res.status(429).json({ success: false, message: 'Too many attempts. Try again later.' });
      }
      return next();
    } catch {
      return res.status(503).json({ success: false, message: 'Please try again later.' });
    }
  };
}
