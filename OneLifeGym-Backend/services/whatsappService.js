import { templates } from '../config/whatsappTemplates.js';
import Notice from '../models/whatsappNotice.js';

export const validMobile = number => typeof number === 'string' && /^[6-9]\d{9}$/.test(number);
export const day = date => new Date(date).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' });
const numeric = value => /^[1-9]\d*$/.test(value || '');

export function enabledFor(gym, event) {
  const env = process.env;
  const template = templates[event];
  if (!template || !gym || String(gym) !== env.GYM_ID || !env.SMSTOKEN?.trim() ||
      !numeric(env.INVOICE_PHONE_NUMBER_ID) || !numeric(env[template.env])) return false;
  if (template.document) return env.INVOICE_WHATSAPP_ENABLED === 'true' &&
    /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(env.INVOICE_API_ORIGIN || '');
  return env.WHATSAPP_NOTICES_ENABLED === 'true' &&
    (!event.startsWith('admin') || validMobile(env.WHATSAPP_ADMIN_NUMBER));
}

export function templateValues(event, values) {
  return templates[event].fields.map(field => {
    const value = String(values[field] ?? '').replace(/[|\s]+/g, ' ').trim();
    if (!value) throw new Error('Missing WhatsApp template value');
    return value;
  }).join('|');
}

export async function submitTemplate(gym, event, number, values, document) {
  if (!enabledFor(gym, event) || !validMobile(number) || !!templates[event].document !== !!document) {
    return { status: 'Rejected' };
  }
  let variables;
  try { variables = templateValues(event, values); }
  catch { return { status: 'Rejected' }; }
  const body = JSON.stringify({
    message_id: process.env[templates[event].env], phone_number_id: process.env.INVOICE_PHONE_NUMBER_ID,
    numbers: number, variables_values: variables,
    ...(document && { media_url: document.url, document_filename: document.filename }),
  });
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch('https://www.fast2sms.com/dev/whatsapp', {
        method: 'POST', headers: { authorization: process.env.SMSTOKEN, 'Content-Type': 'application/json' },
        body, redirect: 'error', signal: AbortSignal.timeout(8000)
      });
      const result = await response.json();
      if (response.ok && result.return === true && result.request_id) {
        return { status: 'Accepted', requestId: String(result.request_id) };
      }
      // A timeout can mean it was sent. Retry only an explicit rate-limit rejection.
      if (result.return !== false) return { status: 'Unknown' };
      if (response.status !== 429 || attempt) return { status: 'Rejected' };
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch { return { status: 'Unknown' }; }
}

export async function notifyOnce(sub, event, member, values, dateKey = '') {
  const gym = sub.gym_id;
  const admin = event.startsWith('admin');
  if (!enabledFor(gym, event) || !member || String(member.gym_id) !== String(gym) ||
      String(member._id) !== String(sub.user) || !member.is_approved) return 'Skipped';
  const number = admin ? process.env.WHATSAPP_ADMIN_NUMBER : member.phone_number;
  if (!validMobile(number) || (!admin && (!member.whatsappOptIn || member.is_banned))) return 'Skipped';
  const _id = [gym, sub._id, event, dateKey].join('/');
  try {
    await Notice.create({ _id, gym, subscription: sub._id, event });
  } catch (error) {
    if (error.code === 11000) return 'Duplicate';
    throw error;
  }
  const result = await submitTemplate(gym, event, number, {
    member: member.name, serial: member.serial_no || 'unassigned', plan: sub.plan,
    end: day(sub.end_date), ...values,
  });
  await Notice.updateOne({ _id, gym }, { $set: result });
  return result.status;
}
