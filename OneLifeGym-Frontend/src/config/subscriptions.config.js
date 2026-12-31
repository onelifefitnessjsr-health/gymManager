// Filter tabs in the member's Subscriptions modal.
export const SUBSCRIPTION_FILTERS = [
  { label: 'All',      value: 'all' },
  { label: 'Current',  value: 'current' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Expired',  value: 'expired' },
];
export const paymentMethodOptions = {
  google_pay: 'Google Pay',
  phonepe: 'PhonePe',
  upi: 'UPI',
  cash: 'Cash',
  card: 'Card',
  other: 'Other',
};

// Keep legacy keys so older recorded transactions and invoices still display cleanly.
export const paymentMethodLabels = {
  ...paymentMethodOptions,
  paytm: 'Paytm',
  debit_card: 'Debit card',
  credit_card: 'Credit card',
  bank_transfer: 'Bank transfer',
};
