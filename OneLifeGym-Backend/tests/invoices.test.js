import test from 'node:test';
import assert from 'node:assert/strict';
import { fiscalYear, issueInvoice } from '../services/invoices.js';
import { invoicePdf } from '../services/invoicePdf.js';
import gym from '../config/gym.config.js';

test('zero-value assignments skip invoicing', async () => {
  assert.equal(await issueInvoice({}, {}, { amount: 0 }), undefined);
});

test('receipt grows for long names, Hindi plans, discounts and fees without adding pages', async () => {
  const now = new Date();
  const input = {
    seller: { ...gym, website: gym.websiteUrl }, member: 'W'.repeat(120), serial: '01507',
    plan: 'सदस्यता '.repeat(10), method: 'bank_transfer', issued: now, paid: now, start: now, end: now,
    price: 99999999, fee: 99999999, discount: 250, total: 199999748, number: 'OLG/26-27/000001'
  };
  const pdf = await invoicePdf(input);
  const short = await invoicePdf({ ...input, member: 'Sample', plan: '3 Month सदस्यता', price: 800, total: 800, fee: 0, discount: 0 });
  const height = bytes => Number(bytes.toString('latin1').match(/\/MediaBox \[0 0 288 (\d+)\]/)[1]);
  assert.ok(height(pdf) > height(short));
  assert.ok(height(short) > 288);
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
  assert.equal(pdf.toString('latin1').match(/\/Type \/Page\b/g).length, 1);
});

test('receipt uses the new brand when the seller snapshot has the old name', async () => {
  const now = new Date();
  const seller = { name: 'One Life Gym', address: gym.address, phone: gym.phone, website: gym.websiteUrl };
  const pdf = await invoicePdf({
    seller, member: 'Sample Member', serial: '00000', plan: 'Monthly Membership', method: 'upi',
    issued: now, paid: now, start: now, end: now, price: 1500, fee: 0, discount: 0,
    total: 1500, number: 'OLG/26-27/000000',
  });
  assert.match(pdf.toString('latin1'), /\(1 Life Fitness\)/);
  assert.equal(seller.name, 'One Life Gym');
});

test('invoice series rolls over at midnight on April 1 in India', () => {
  assert.equal(fiscalYear(new Date('2026-03-31T18:29:59Z')), '25-26');
  assert.equal(fiscalYear(new Date('2026-03-31T18:30:00Z')), '26-27');
  assert.equal(fiscalYear(new Date('2027-01-01')), '26-27');
});
