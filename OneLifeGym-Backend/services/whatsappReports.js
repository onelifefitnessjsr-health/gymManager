import Invoice from '../models/invoice.js';

const statuses = new Map(['Accepted', 'Sent', 'Failed', 'Delivered', 'Read'].map(s => [s.toLowerCase(), s]));

export function parseReport(body, id, sender) {
  if (body?.success !== true || !Array.isArray(body.data)) return null;
  const rows = body.data.filter(r => (r.fast2sms_request_id || r.request_id) === id &&
    String(r.phone_number_id) === sender);
  if (rows.length !== 1) return null;
  const row = rows[0];
  const status = statuses.get(String(row.status).toLowerCase());
  if (!status) return null;
  const code = String(row.errors?.[0]?.code ?? row.errors?.code ??
    row.status_description?.match(/Error:\s*(\d+)/i)?.[1] ?? '');
  return { status, errorCode: status === 'Failed' && /^\d{3,8}$/.test(code) ? code : null };
}

async function lookup(id, signal) {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return null;
  const response = await fetch('https://www.fast2sms.com/dev/whatsapp/' + id, {
    headers: { authorization: process.env.SMSTOKEN }, redirect: 'error', signal
  });
  if (!response.ok) return null;
  const json = JSON.parse((await response.text()).replace(/("phone_number_id"\s*:\s*)(\d+)/g, '$1"$2"'));
  return parseReport(json, id, process.env.INVOICE_PHONE_NUMBER_ID);
}

// Run only after subscription processing. Never let an old report replace a resend.
export async function syncReports(gym) {
  const summary = { checked: 0, unavailable: 0 };
  if (!gym || String(gym) !== process.env.GYM_ID || !process.env.SMSTOKEN || !process.env.INVOICE_PHONE_NUMBER_ID) return summary;
  const signal = AbortSignal.timeout(5000);
  const filter = {
    admin: gym, delivery: { $in: ['Accepted', 'Sent'] }, requestId: { $type: 'string', $ne: '' },
    $or: [{ checkedAt: { $exists: false } }, { checkedAt: { $lt: new Date(Date.now() - 12 * 3600000) } }]
  };
  const rows = await Invoice.find(filter).sort({ checkedAt: 1, _id: 1 }).limit(25)
    .select('requestId delivery').maxTimeMS(1500).lean();
  async function worker() {
    while (rows.length && !signal.aborted) {
      const { _id, requestId, delivery } = rows.shift();
      const match = { admin: gym, _id, requestId, delivery };
      const claim = await Invoice.updateOne({ ...filter, ...match }, { $set: { checkedAt: new Date() } });
      if (!claim.modifiedCount) continue;
      const report = await lookup(requestId, signal).catch(() => null);
      if (!report) { summary.unavailable++; continue; }
      summary.checked++;
      if (delivery === 'Sent' && report.status === 'Accepted') continue;
      await Invoice.updateOne(match, { $set: { delivery: report.status, errorCode: report.errorCode } });
    }
  }
  await Promise.all([worker(), worker()]);
  return summary;
}
