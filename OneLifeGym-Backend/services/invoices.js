import Invoice, { InvoiceCounter } from '../models/invoice.js';
import Subscription from '../models/subscription.js';
import User from '../models/user.js';
import gym from '../config/gym.config.js';
import { INDIA_OFFSET } from './planTerms.js';
import { validMobile } from './whatsappService.js';

export function fiscalYear(issued) {
  const day = new Date(+issued + INDIA_OFFSET);
  const start = day.getUTCFullYear() - Number(day.getUTCMonth() < 3);
  return String(start).slice(-2) + '-' + String(start + 1).slice(-2);
}

export async function invoiceStates(admin, rows) {
  const [subs, members] = await Promise.all([
    Subscription.find({ gym_id: admin, _id: { $in: rows.map(i => i._id) } })
      .select('user start_date end_date price discount plan registrationFee').lean(),
    User.find({ gym_id: admin, is_approved: true, _id: { $in: rows.map(i => i.user) } })
      .select('phone_number is_banned').lean()
  ]);
  return new Map(rows.map(i => {
    const sub = subs.find(s => s._id.equals(i._id) && s.user.equals(i.user));
    const user = members.find(m => m._id.equals(i.user));
    let status = 'Current';
    if (!sub || !user || user.is_banned) status = 'Archived';
    else if (sub.plan !== i.plan || sub.price !== i.price || (sub.discount || 0) !== i.discount ||
      (sub.registrationFee || 0) !== i.fee || +sub.start_date !== +i.start || +sub.end_date !== +i.end) status = 'Terms changed';
    else if (!i.phone?.trim() && !user.phone_number?.trim()) status = 'No mobile';
    else if (i.phone !== user.phone_number) status = 'Mobile changed';
    else if (!validMobile(i.phone)) status = 'Invalid mobile format for WhatsApp';
    return [String(i._id), status];
  }));
}

export async function issueInvoice(member, sub, payment, serial = member.serial_no, event = 'welcome') {
  if (!payment.amount) return;
  const admin = member.gym_id;
  const issued = new Date();
  const year = fiscalYear(issued);
  const { sequence } = await InvoiceCounter.findOneAndUpdate(
    { _id: admin + '/' + year }, { $inc: { sequence: 1 } }, { returnDocument: 'after', upsert: true });
  return Invoice.create({
    _id: sub._id, admin, user: member._id, issued, paid: payment.date, event,
    number: 'OLG/' + year + '/' + String(sequence).padStart(6, '0'),
    seller: { name: gym.name, address: gym.address, phone: gym.phone, website: gym.websiteUrl },
    member: member.name, serial, phone: member.phone_number, plan: sub.plan,
    start: sub.start_date, end: sub.end_date, price: sub.price, discount: sub.discount || 0,
    fee: sub.registrationFee || 0, total: payment.amount, method: payment.method
  });
}
