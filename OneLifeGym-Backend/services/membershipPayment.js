import { check, INDIA_OFFSET, money, numericField, parseDay, today } from './planTerms.js';

export const paymentMethods = ['cash', 'upi', 'debit_card', 'credit_card', 'bank_transfer'];

export function paymentDetails(input, role, firstMembership) {
  const admin = role === 'admin';
  check(admin || !('registrationFee' in input || 'transactionDate' in input),
    'Only admins can set registration fees or payment dates.', 403);
  check(paymentMethods.includes(input.paymentMethod), 'Choose a payment method.');
  const registrationFee = money(numericField(input.registrationFee));
  check(!registrationFee || firstMembership, 'The registration fee applies only to a first membership.');
  const day = input.transactionDate ? parseDay(input.transactionDate, 'Enter a valid transaction date.') : today();
  check(day <= today(), 'The transaction date cannot be in the future.');
  return { method: input.paymentMethod, date: new Date(+day - INDIA_OFFSET), registrationFee };
}

export const totalPaid = ({ amount, registrationFee = 0 }) =>
  (Math.round(amount * 100) + Math.round(registrationFee * 100)) / 100;
