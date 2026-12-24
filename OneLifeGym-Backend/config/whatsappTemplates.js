const invoice = ['member', 'plan', 'amount', 'start', 'end', 'invoice'];
const payment = ['member', 'serial', 'plan', 'amount', 'recorded', 'start', 'end'];
const memberDates = ['member', 'plan', 'end'];
const adminDates = ['member', 'serial', 'plan', 'end'];

// The field order is the contract with the approved Fast2SMS template.
export const templates = {
  welcome: {
    name: 'olg_membership_confirmed', env: 'INVOICE_MESSAGE_ID', fields: invoice, document: true,
    body: 'Welcome to One Life Gym, {{1}}. Your {{2}} membership is confirmed. We received INR {{3}}. Your plan runs from {{4}} through {{5}}. Invoice {{6}} is attached for your records.'
  },
  renewed: {
    name: 'olg_membership_renewed', env: 'RENEWAL_INVOICE_MESSAGE_ID', fields: invoice, document: true,
    body: 'Hi {{1}}, Your {{2}} membership at One Life Gym has been renewed. We received INR {{3}}. Your renewed plan runs from {{4}} through {{5}}. Invoice {{6}} is attached for your records.'
  },
  adminWelcome: {
    name: 'olg_admin_enrollment', env: 'WA_ADMIN_ENROLLMENT_ID', fields: payment,
    body: 'One Life Gym registration confirmed for {{1}} (member ID {{2}}). The {{3}} plan was purchased for INR {{4}}. Payment was recorded on {{5}}. Membership runs from {{6}} through {{7}} inclusive.'
  },
  adminRenewed: {
    name: 'olg_admin_renewal', env: 'WA_ADMIN_RENEWAL_ID', fields: payment,
    body: 'One Life Gym renewal confirmed for {{1}} (member ID {{2}}). The {{3}} plan was renewed for INR {{4}}. Payment was recorded on {{5}}. The new term runs from {{6}} through {{7}} inclusive.'
  },
  reminder: {
    name: 'olg_membership_expiring', env: 'WA_MEMBER_REMINDER_ID', fields: memberDates,
    body: 'Hi {{1}}, Your {{2}} membership at One Life Gym expires in three days. Your last day of access under this plan is {{3}}. No action is needed if you have already renewed.'
  },
  expired: {
    name: 'olg_membership_expired', env: 'WA_MEMBER_EXPIRED_ID', fields: memberDates,
    body: 'Hi {{1}}, Your {{2}} membership at One Life Gym has expired. Your last day of access under this plan was {{3}}. Please contact the front desk if this date is incorrect.'
  },
  adminReminder: {
    name: 'olg_admin_expiring', env: 'WA_ADMIN_REMINDER_ID', fields: adminDates,
    body: 'One Life Gym membership update for {{1}} (member ID {{2}}). The {{3}} plan expires in three days. The last valid day is {{4}}. This is a scheduled account notice.'
  },
  adminExpired: {
    name: 'olg_admin_expired', env: 'WA_ADMIN_EXPIRED_ID', fields: adminDates,
    body: 'One Life Gym membership update for {{1}} (member ID {{2}}). The {{3}} plan has expired. The last valid day was {{4}}. This is a scheduled account notice.'
  },
  noCharge: {
    name: 'olg_membership_no_charge', env: 'WA_MEMBER_NO_CHARGE_ID', fields: ['member', 'plan', 'start', 'end'],
    body: 'Hi {{1}}, your {{2}} membership at One Life Gym is confirmed from {{3}} through {{4}} inclusive. No payment was due for this membership period.'
  }
};
