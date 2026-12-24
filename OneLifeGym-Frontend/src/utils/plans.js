export const priceText = price => '₹' + Number(price).toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(Number(price)) ? 0 : 2, maximumFractionDigits: 2 });
export const termText = ({ duration, unit }) => duration + ' ' + (duration === 1 ? unit.slice(0, -1) : unit);
export const gymDay = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

export function previewEnd(day, plan, extra) {
  if (!day || day.length !== 10 || !plan) return '';
  const start = new Date(day);
  const { duration, unit } = plan;
  const extraDays = Number(extra || 0);
  if (!Number.isFinite(+start) || !Number.isFinite(extraDays)) return '';
  if (unit !== 'years') {
    const days = duration * (unit === 'months' ? 30 : 1);
    const end = new Date(+start + (days + extraDays - 1) * 86400000);
    return Number.isFinite(+end) ? end.toISOString().slice(0, 10) : '';
  }
  const year = start.getUTCFullYear() + duration;
  const month = start.getUTCMonth();
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const end = new Date(Date.UTC(year, month, Math.min(start.getUTCDate() - 1, last) + extraDays));
  return Number.isFinite(+end) ? end.toISOString().slice(0, 10) : '';
}
