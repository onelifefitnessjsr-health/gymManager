import { createHash, randomBytes } from 'node:crypto';
import User from '../models/user.js';
import { totalPaid } from './membershipPayment.js';
import { day, enabledFor, notifyOnce, submitTemplate } from './whatsappService.js';
import Invoice from '../models/invoice.js';
import { filename } from './invoicePdf.js';
import { invoiceStates } from './invoices.js';
import { check } from './planTerms.js';

export const mediaHash = token => createHash('sha256').update(token).digest('hex');

export function deliveryEnabled(admin) {
  return enabledFor(admin, 'welcome') || enabledFor(admin, 'renewed');
}

export async function sendInvoice(admin, id, automatic = false) {
  check(deliveryEnabled(admin), 'WhatsApp invoices are disabled.', 409);
  const invoice = await Invoice.findOne({ admin, _id: id }).lean();
  check(invoice, 'Invoice not found.', 404);
  const event = invoice.event || 'welcome';
  check(enabledFor(admin, event), 'This invoice template is unavailable.', 409);
  const states = await invoiceStates(admin, [invoice]);
  check(states.get(String(id)) === 'Current', 'Review the mobile number and membership before sending.', 409);
  const token = randomBytes(32).toString('hex');
  // Only the derived hash is stored.
  const hash = mediaHash(token);
  const claim = await Invoice.updateOne({ admin, _id: id, user: invoice.user,
    ...(automatic ? { delivery: 'Unsent' } : { $or: [
      { attemptedAt: { $exists: false } }, { attemptedAt: { $lt: new Date(Date.now() - 60000) } }
    ] })
  }, { $set: { delivery: 'Sending', attemptedAt: new Date(), mediaHash: hash,
    mediaUntil: new Date(Date.now() + 30 * 60000) } });
  check(claim.modifiedCount, 'Recently attempted. Check the status before retrying in a minute.', 409);
  let delivery = 'Unknown', requestId;
  try {
    ({ status: delivery, requestId } = await submitTemplate(admin, event, invoice.phone, {
      member: invoice.member, plan: invoice.plan, amount: invoice.total.toFixed(2),
      start: day(invoice.start), end: day(invoice.end), invoice: invoice.number,
    }, { url: process.env.INVOICE_API_ORIGIN + '/finance/invoice-media/' + token + '.pdf', filename: filename(invoice) }));
  } catch { /* Keep the claim if acceptance could not be established. */ }
  await Invoice.updateOne({ admin, _id: id, mediaHash: hash }, {
    $set: { delivery, requestId: requestId || null }, ...(delivery === 'Rejected' && { $unset: { mediaUntil: 1, mediaHash: 1 } })
  });
  return delivery;
}

// The payment is committed. A provider failure must never roll it back.
export async function afterPayment(admin, sub, role, input, first = false) {
  const adminEvent = first ? 'adminWelcome' : 'adminRenewed';
  if (String(admin) !== process.env.GYM_ID || String(sub.gym_id) !== String(admin) ||
      !(deliveryEnabled(admin) || enabledFor(admin, adminEvent) || enabledFor(admin, 'noCharge'))) return;
  try {
    const member = await User.findOne({ _id: sub.user, gym_id: admin, is_approved: true })
      .select('gym_id name serial_no phone_number whatsappOptIn is_approved is_banned').lean();
    if (!member) return;
    const amount = totalPaid(sub);
    const start = day(sub.start_date);
    const recorded = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
    }) + ' IST';
    const tasks = [notifyOnce(sub, adminEvent, member, { amount: amount.toFixed(2), start, recorded })];
    const once = role === 'admin' && input.whatsappConsent !== 'no' &&
      (input.whatsappConsent === 'once' || input.invoiceConsent === 'yes');
    if (!amount) tasks.push(notifyOnce(sub, 'noCharge', member, { start }));
    else if (!member.is_banned && (member.whatsappOptIn || once) &&
        enabledFor(admin, first ? 'welcome' : 'renewed')) {
      tasks.push(sendInvoice(admin, sub._id, true));
    }
    const results = await Promise.allSettled(tasks);
    if (results.some(r => r.status === 'rejected')) console.warn('Review WhatsApp payment notifications.');
  } catch {
    console.warn('WhatsApp payment notification unavailable.');
  }
}
