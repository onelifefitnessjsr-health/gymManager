import Expense from '../models/expense.js';
import { check, INDIA_OFFSET, money, parseDay, today } from './planTerms.js';

export function expenseFields({ date, name, description = '', amount }) {
  const day = parseDay(date);
  check(day <= today(), 'Choose today or an earlier date.');
  check(typeof name === 'string' && name.trim() && name.length <= 100, 'Enter a name of up to 100 characters.');
  check(typeof description === 'string' && description.length <= 500, 'Description must be at most 500 characters.');
  check(money(amount) > 0, 'Enter an amount greater than zero.');
  return { date: new Date(+day - INDIA_OFFSET), name: name.trim(), description: description.trim(),
    paise: Math.round(amount * 100) };
}

export function monthRange(month) {
  check(typeof month === 'string' && /^\d{4}-\d{2}$/.test(month), 'Choose a valid month.');
  const first = parseDay(month + '-01');
  const startDate = new Date(+first - INDIA_OFFSET);
  first.setUTCMonth(first.getUTCMonth() + 1);
  return { startDate, endDate: new Date(+first - INDIA_OFFSET - 1) };
}

export async function earnings(admin, startDate, endDate, totalRevenue) {
  const [expenses] = await Expense.aggregate([
    { $match: { admin, voidedAt: null, date: { $gte: startDate, $lte: endDate } } },
    { $group: { _id: null, total: { $sum: '$paise' } } }
  ]);
  const paise = expenses?.total ?? 0;
  return { totalExpenses: paise / 100, netEarnings: (Math.round(totalRevenue * 100) - paise) / 100 };
}
