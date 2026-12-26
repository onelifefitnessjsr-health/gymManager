import PDFDocument from 'pdfkit';
import barcode from 'jsbarcode';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import gym from '../config/gym.config.js';

const resolve = createRequire(import.meta.url).resolve;
const logo = fileURLToPath(new URL('../config/invoice-logo.png', import.meta.url));
const date = value => value.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
// Keep legacy method labels so older invoices still render cleanly.
const methods = {
  google_pay: 'Google Pay', phonepe: 'PhonePe', upi: 'UPI', cash: 'Cash', card: 'Card', other: 'Other',
  debit_card: 'Debit card', credit_card: 'Credit card', bank_transfer: 'Bank transfer',
};
export const filename = invoice => invoice.number.replaceAll('/', '-') + '.pdf';

const width = 288, left = 17, right = width - left, inner = right - left;
const mono = 'Courier', bold = 'Courier-Bold';
const segments = new Intl.Segmenter('hi', { granularity: 'grapheme' });

// Measure before adding the page so short receipts and long names both print on one strip.
function wrap(value, limit, measure) {
  const lines = [''];
  const fits = text => measure(text) <= limit;
  for (const word of value.trim().split(/\s+/)) {
    const line = lines.at(-1);
    if (line && fits(line + ' ' + word)) {
      lines[lines.length - 1] += ' ' + word;
      continue;
    }
    if (line) lines.push('');
    for (const { segment } of segments.segment(word)) {
      if (!fits(lines.at(-1) + segment)) lines.push('');
      lines[lines.length - 1] += segment;
    }
  }
  return lines;
}

function printBarcode(pdf, number, y) {
  const code = {};
  barcode(code, number, { format: 'CODE128' });
  const bars = code.encodings.map(part => part.data).join('');
  const unit = Math.min(1.1, (inner - 32) / bars.length);
  const start = (width - bars.length * unit) / 2;
  for (const run of bars.matchAll(/1+/g)) {
    pdf.rect(start + run.index * unit, y, run[0].length * unit, 29);
  }
  pdf.fill('black');
}

export function invoicePdf(i) {
  const storedName = i.seller.name;
  // Display the rebrand on older PDFs without rewriting the seller snapshot.
  const sellerName = storedName.trim().toLowerCase() === 'one life gym' ? gym.name : storedName;
  return new Promise((resolvePdf, reject) => {
    const pdf = new PDFDocument({ autoFirstPage: false, info: { Title: i.number, Author: sellerName } });
    const chunks = [];
    pdf.on('data', chunk => chunks.push(chunk));
    pdf.on('error', reject);
    pdf.on('end', () => resolvePdf(Buffer.concat(chunks)));
    pdf.registerFont('latin', resolve('@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff'));
    pdf.registerFont('dev', resolve('@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff'));

    const address = wrap(i.seller.address, inner - 8, s => pdf.font(mono).fontSize(9).widthOfString(s));
    // Keep each Devanagari run together for shaping, switching back for Latin and digits.
    function labelLine(value, y) {
      let x = left;
      for (const [run] of value.matchAll(/[\u0900-\u097f\u200c\u200d]+|[^\u0900-\u097f\u200c\u200d]+/gu)) {
        pdf.font(/[\u0900-\u097f]/u.test(run) ? 'dev' : 'latin').fontSize(10);
        if (y !== undefined) pdf.text(run, x, y, { lineBreak: false });
        x += pdf.widthOfString(run);
      }
      return x - left;
    }
    const member = wrap(i.member, inner, labelLine);
    const plan = wrap(i.plan, inner - 99, labelLine);
    const extras = [['Registration fee', i.fee], ['Discount', -i.discount]].filter(([, value]) => value);
    const height = 518 + address.length * 11 + (member.length + plan.length) * 15 +
      (i.phone ? 15 : 0) + extras.length * 17;
    pdf.addPage({ size: [width, height], margin: 0 });

    function text(value, x, y, size = 10, font = mono, align = 'left') {
      pdf.font(font).fontSize(size);
      const length = pdf.widthOfString(value);
      const offset = align === 'center' ? length / 2 : align === 'right' ? length : 0;
      pdf.text(value, x - offset, y, { lineBreak: false });
    }
    const center = (value, y, size, font) => text(value, width / 2, y, size, font, 'center');
    function row(key, value, y) {
      text(key, left, y);
      text(value, right, y, 10, bold, 'right');
    }
    function rule(y, solid = false) {
      pdf.save().lineWidth(solid ? 1.3 : .7);
      if (!solid) pdf.dash(3, { space: 2.2 });
      pdf.moveTo(left, y).lineTo(right, y).stroke().restore();
    }
    function amount(value, y, size = 10) {
      const digits = Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      text(digits, right, y, size, bold, 'right');
      const x = right - pdf.widthOfString(digits) - 2;
      text('₹', x, y - size * .32, size, 'dev', 'right');
      if (value < 0) text('-', x - size * .65, y, size, bold, 'right');
    }
    pdf.image(logo, width / 2 - 21, 15, { fit: [42, 42], align: 'center', valign: 'center' });
    center(sellerName.toUpperCase(), 65, 19, 'Helvetica-Bold');
    let y = 90;
    for (const line of address) { center(line, y, 9); y += 11; }
    center(i.seller.phone, y + 3, 10, bold);
    rule(y + 22, true);
    pdf.font(bold).fontSize(12).text('INVOICE', left, y + 30, { width: inner, characterSpacing: 4, align: 'center' });
    rule(y + 47, true);
    row('Invoice no.', i.number, y + 58);
    row('Issued', date(i.issued), y + 73);
    row('Payment date', date(i.paid), y + 88);
    rule(y + 107);
    text('BILL TO', left, y + 118, 9, bold);
    y += 130;
    for (const line of member) { labelLine(line, y); y += 15; }
    row('Member ID', i.serial || '-', y + 4);
    if (i.phone) { y += 15; row('Mobile', i.phone, y + 4); }
    rule(y + 23);
    row('DESCRIPTION', 'AMOUNT', y + 34);
    rule(y + 50);
    y += 58;
    amount(i.price, y + 4);
    for (const line of plan) { labelLine(line, y); y += 15; }
    text(date(i.start) + ' to ' + date(i.end), left, y + 4, 9);
    y += 24;
    for (const [key, value] of extras) {
      text(key, left, y);
      amount(value, y);
      y += 17;
    }
    rule(y + 2, true);
    text('TOTAL PAID', left, y + 14, 14, bold);
    amount(i.total, y + 14, 14);
    rule(y + 35, true);
    row('Payment method', methods[i.method] || '-', y + 46);
    rule(y + 65);
    printBarcode(pdf, i.number, y + 80);
    center(i.number, y + 115, 9);
    center('Thank you for choosing ' + sellerName + '!', y + 139, 10, bold);
    center(i.seller.website.replace(/^https?:\/\//, ''), y + 155, 9);
    center('Computer-generated invoice', y + 171, 8);
    center('Membership payments are non-refundable.', y + 187, 9, bold);
    pdf.end();
  });
}
