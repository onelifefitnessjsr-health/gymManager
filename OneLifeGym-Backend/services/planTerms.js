import { randomUUID } from 'node:crypto';
import Plan from '../models/plan.js';

export class RequestError extends Error {
  constructor(message, httpStatus, field) {
    super(message);
    this.httpStatus = httpStatus;
    this.field = field;
  }
}

export function check(condition, message, status = 400) {
  if (!condition) throw new RequestError(message, status);
}

export function failure(res, error, operation) {
  if (error.code === 11000) {
    const field = ['phone_number', 'serial_no', 'email'].find(key => error.keyPattern?.[key]);
    const label = { phone_number: 'Phone number', serial_no: 'Serial number', email: 'Email' }[field];
    return res.status(409).json({ success: false, message: label ? label + ' already registered at this gym.' : 'This record already exists.' });
  }
  const safe = error instanceof RequestError;
  const status = safe ? error.httpStatus : (['CastError', 'ValidationError'].includes(error.name) ? 400 : 500);
  if (status === 500 && operation) {
    const reference = randomUUID().slice(0, 8);
    const code = Number.isInteger(error.code) ? error.code : undefined;
    console.error('Member operation failed', { operation, reference, code });
    return res.status(500).json({
      success: false,
      message: 'The server could not finish saving. Check the member list before retrying. Reference ' + reference + '.',
    });
  }
  return res.status(status).json({ success: false, ...(safe && error.field && { field: error.field }),
    message: safe ? error.message :
    status === 400 ? 'Please check the submitted fields.' : 'Unable to save or load the record. Please retry.' });
}

// FormData supplies decimal strings. Never coerce arrays, booleans or objects.
export function numericField(value) {
  if (value === undefined || value === '') return 0;
  check(typeof value === 'number' || (typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value)),
    'Enter a valid number.');
  return Number(value);
}

export function money(value) {
  check(typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 99999999 &&
    Math.round(value * 100) / 100 === value, 'Enter a valid rupee amount with up to two decimal places.');
  return value;
}

export function planFields(data) {
  const { duration, unit, price, status, description = '' } = data;
  const name = typeof data.name === 'string' && data.name.trim().replace(/\s+/g, ' ');
  check(name && name.length <= 80 && !/[<>|]/.test(name), 'Enter a plan name of up to 80 characters without <, > or |.');
  check(typeof description === 'string' && description.length <= 500, 'Description must be at most 500 characters.');
  const max = { days: 36525, months: 1200, years: 100 };
  check(typeof unit === 'string' && Object.hasOwn(max, unit) && Number.isInteger(duration) && duration > 0 && duration <= max[unit],
    'Choose a whole number of days, months or years up to 100 years.');
  check(['active', 'paused', 'archived'].includes(status) && typeof data.public === 'boolean', 'Invalid plan visibility or status.');
  return { name, nameKey: name.toLowerCase(), duration, unit, price: money(price), description: description.trim(), public: data.public, status };
}

export async function activePlan(gym_id, input, online = false) {
  check(typeof input.planId === 'string' && /^[a-f\d]{24}$/i.test(input.planId), 'Choose an active plan.');
  const plan = await Plan.findOne({ gym_id, _id: input.planId, status: 'active',
    ...(online ? { public: true } : {}) }).lean();
  check(plan && plan.version === numericField(input.version), 'This plan changed or is unavailable. Please select an active plan again.', 409);
  return plan;
}

// Store day labels as UTC midnight, with the gym's day boundary in India.
export const DAY = 86400000;
export const INDIA_OFFSET = 330 * 60000;
export const today = () => new Date(Math.floor((Date.now() + INDIA_OFFSET) / DAY) * DAY);
export const dateLabel = date => date.toISOString().slice(0, 10);
export function parseDay(value, message = 'Enter a valid date.') {
  check(typeof value === 'string', message);
  const date = new Date(value);
  check(/^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(+date) &&
    dateLabel(date) === value && date.getUTCFullYear() >= 1900 && date.getUTCFullYear() <= 9900, message);
  return date;
}
export function expiry(start, { duration, unit }, extra = 0) {
  if (unit !== 'years') {
    const days = duration * (unit === 'months' ? 30 : 1);
    return new Date(+start + (days + extra - 1) * DAY);
  }
  // Annual plans still end the day before the anniversary, including leap-day starts.
  const year = start.getUTCFullYear() + duration;
  const month = start.getUTCMonth();
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(start.getUTCDate() - 1, last) + extra));
}
export function statusFor(start, end, now = today()) {
  return start > now ? 'Upcoming' : end < now ? 'Expired' : 'Active';
}
export function subscriptionTerms(plan, input, role) {
  const admin = role === 'admin';
  check(admin || !['discount', 'extra_days', 'start_date', 'end_date', 'amount'].some(key => key in input),
    'Only admins can adjust subscription terms.', 403);
  const start = admin && input.start_date ? parseDay(input.start_date, 'Enter a valid membership start date.') : today();
  const discount = money(numericField(input.discount));
  const extra = numericField(input.extra_days);
  check(discount <= plan.price, 'Discount cannot exceed the plan price.');
  check(Number.isInteger(extra) && extra >= 0 && extra <= 36525, 'Extra days must be a non-negative whole number up to 36525.');
  const end = input.end_date ? parseDay(input.end_date, 'Enter a valid membership expiry date.') : expiry(start, plan, extra);
  check(end.getUTCFullYear() <= 9900, 'Expiry date is out of range.');
  check(end >= start, 'Expiry must be on or after the start date.');
  return {
    planId: plan._id, version: plan.version, plan: plan.name, duration: plan.duration, unit: plan.unit,
    price: plan.price, discount, amount: Math.round((plan.price - discount) * 100) / 100,
    extra_days: extra, start_date: start, end_date: end, status: statusFor(start, end),
    days_left: Math.max(0, (end - Math.max(+start, +today())) / DAY + 1)
  };
}
