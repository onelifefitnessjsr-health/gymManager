import { basename } from 'node:path';
import Invoice from '../models/invoice.js';
import { check, failure } from '../services/planTerms.js';
import { invoicePdf, filename } from '../services/invoicePdf.js';
import { invoiceStates } from '../services/invoices.js';
import { deliveryEnabled, mediaHash, sendInvoice } from '../services/invoiceDelivery.js';
import { enabledFor } from '../services/whatsappService.js';

export function invoiceOptions(req, res) {
  res.set('Cache-Control', 'no-store').json({ enabled: deliveryEnabled(req.user.gym_id) });
}

export async function resendInvoice(req, res) {
  try {
    check(req.body.consent === true, 'Confirm the member agreed to receive the invoice.');
    res.json({ delivery: await sendInvoice(req.user.gym_id, req.params.id) });
  } catch (error) { failure(res, error); }
}

export async function invoiceMedia(req, res) {
  try {
    check(/^[a-f0-9]{64}$/.test(req.params.token) && deliveryEnabled(process.env.GYM_ID), 'Link unavailable.', 404);
    const invoice = await Invoice.findOne({ admin: process.env.GYM_ID, mediaHash: mediaHash(req.params.token),
      mediaUntil: { $gt: new Date() } }).lean();
    check(invoice && enabledFor(invoice.admin, invoice.event || 'welcome') &&
      (await invoiceStates(invoice.admin, [invoice])).get(String(invoice._id)) === 'Current',
      'Link unavailable.', 404);
    await serveInvoice(res, invoice);
  } catch (error) { failure(res, error); }
}

export async function listInvoices(req, res) {
  try {
    const page = Number(req.query.page || 1);
    check(Number.isInteger(page) && page >= 1 && page <= 100000, 'Invalid page.');
    const filter = { admin: req.user.gym_id };
    const search = req.query.search;
    if (search) {
      check(typeof search === 'string' && search.length <= 80, 'Invalid invoice search.');
      filter.$or = [{ number: search.toUpperCase() }, { serial: search }];
    }
    const rows = await Invoice.find(filter).sort({ issued: -1, _id: -1 }).skip((page - 1) * 20)
      .limit(21).select('-seller -mediaHash -mediaUntil').lean();
    const states = await invoiceStates(filter.admin, rows);
    res.set('Cache-Control', 'private, no-store').json({ enabled: deliveryEnabled(filter.admin), hasMore: rows.length > 20,
      rows: rows.slice(0, 20).map(({ _id, number, member, serial, total, issued, delivery, plan, event }) => ({
        id: _id, number, member, serial, total, issued, delivery, plan, status: states.get(String(_id)),
        canSend: enabledFor(filter.admin, event || 'welcome')
      })) });
  } catch (error) { failure(res, error); }
}

export async function serveInvoice(res, invoice, download = false) {
  check(invoice, 'Invoice not found.', 404);
  let bytes;
  try { bytes = await invoicePdf(invoice); }
  catch (error) {
    console.error('Invoice PDF generation failed', {
      name: error?.name,
      code: error?.code,
      ...(error?.path && { file: basename(String(error.path)) }),
    });
    throw error;
  }
  res.set({ 'Content-Type': 'application/pdf', 'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    'Content-Disposition': (download ? 'attachment' : 'inline') + '; filename="' + filename(invoice) + '"' }).send(bytes);
}

export async function getInvoice(req, res) {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, admin: req.user.gym_id }).lean();
    await serveInvoice(res, invoice, req.query.download === '1');
  } catch (error) { failure(res, error); }
}
