import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parse } from 'dotenv';
import { templates } from '../config/whatsappTemplates.js';

// Read-only lookup. Never send, upload or change a provider template.
const env = parse(readFileSync(new URL('../.env.example', import.meta.url)));
if (!env.SMSTOKEN) throw new Error('Set SMSTOKEN in the private development settings.');
const response = await fetch('https://www.fast2sms.com/dev/dlt_manager/whatsapp?type=template', {
  headers: { authorization: env.SMSTOKEN }, redirect: 'error', signal: AbortSignal.timeout(15000),
});
const body = await response.text();
// Provider IDs may be serialized as integers wider than JavaScript's safe range.
const result = JSON.parse(body.replace(/("(?:phone_number_id|message_id)"\s*:\s*)(\d+)/g, '$1"$2"'));
if (!response.ok || !result.success || !Array.isArray(result.data)) {
  throw new Error('Fast2SMS lookup unavailable. Check the API key and account permissions.');
}
const accounts = result.data.filter(row => row.connection_status === 'CONNECTED' &&
  (env.INVOICE_PHONE_NUMBER_ID ? String(row.phone_number_id) === env.INVOICE_PHONE_NUMBER_ID :
    /one\s*life/i.test(row.verified_name)));
if (accounts.length !== 1 || !/^\d+$/.test(accounts[0].phone_number_id)) {
  throw new Error('Choose one connected gym sender with INVOICE_PHONE_NUMBER_ID.');
}
const account = accounts[0];
const draft = new URL('../../.local/whatsapp/fast2sms-settings.env', import.meta.url);
const saved = existsSync(draft) ? parse(readFileSync(draft)) : {};
const adminNumber = env.WHATSAPP_ADMIN_NUMBER ||
  (saved.INVOICE_PHONE_NUMBER_ID === String(account.phone_number_id) ? saved.WHATSAPP_ADMIN_NUMBER : '');
const available = account.templates || [];
console.log('Connected gym sender. Templates on account:', available.length);
const settings = ['# Private staging values. Merge only approved IDs into backend settings.',
  '# Keep the existing SMSTOKEN and set GYM_ID to the target gym owner ID.',
  'INVOICE_WHATSAPP_ENABLED=false', 'WHATSAPP_NOTICES_ENABLED=false',
  'INVOICE_PHONE_NUMBER_ID=' + account.phone_number_id, 'WHATSAPP_ADMIN_NUMBER=' + (/^[6-9]\d{9}$/.test(adminNumber) ? adminNumber : ''),
  'INVOICE_API_ORIGIN=', 'CRON_SECRET='];
const normalize = text => text?.replace(/\s+/g, ' ').trim();
for (const expected of Object.values(templates)) {
  const match = available.find(t => t.template_name === expected.name && /^en(?:_|$)/i.test(t.language));
  const header = match?.components?.find(c => c.type === 'HEADER');
  const content = match?.components?.find(c => c.type === 'BODY');
  const ready = match?.status?.toUpperCase() === 'APPROVED' && match.category === 'UTILITY' &&
    /^\d+$/.test(match.message_id) && normalize(content?.text) === normalize(expected.body) &&
    (expected.document ? header?.format === 'DOCUMENT' : !header);
  console.log(expected.name, ready ? 'ready' : match ? 'review approval, category, header and text' : 'missing');
  settings.push(expected.env + '=' + (ready ? match.message_id : ''));
}
if (process.argv.includes('--save')) {
  const folder = new URL('../../.local/whatsapp/', import.meta.url);
  mkdirSync(folder, { recursive: true });
  writeFileSync(draft, settings.join('\n') + '\n', { mode: 0o600 });
  console.log('Saved private draft under .local/whatsapp. No application settings changed.');
}
