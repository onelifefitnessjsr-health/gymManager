import { gymDay } from './plans';

const gymDateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric',
});

export function formatDate(value, fallback = '—') {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isFinite(+date) ? gymDateFormat.format(date).replaceAll('/', '-') : fallback;
}

const dayNumber = value => Date.parse(String(value).slice(0, 10)) / 86400000;

// The gym counts both start and expiry dates as membership days.
export function computeDaysLeft(start, end) {
  if (!end) return null;
  const now = dayNumber(gymDay());
  const days = dayNumber(end) - Math.max(now, start ? dayNumber(start) : now) + 1;
  return Number.isFinite(days) ? Math.max(0, days) : null;
}

export function isYetToStart(start) {
  return Boolean(start && dayNumber(start) > dayNumber(gymDay()));
}

export function displayedSubscription(member) {
  const subs = member.subscriptions || [];
  return subs.find(s => s.status === 'Active') || subs.filter(s => s.status === 'Upcoming').at(-1) || subs[0];
}

export function membershipLabel(member) {
  const sub = displayedSubscription(member);
  if (!sub) return '—';
  if (isYetToStart(sub.start_date)) return 'Upcoming';
  const days = computeDaysLeft(sub.start_date, sub.end_date);
  if (days === null) return '—';
  return days === 0 ? 'Expired' : days === 1 ? 'Ends today' : days + ' days left';
}
