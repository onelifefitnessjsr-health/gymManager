import Expense from '../models/expense.js';
import Finance from '../models/finance.js';
import { check, failure, INDIA_OFFSET, dateLabel } from '../services/planTerms.js';
import { expenseFields, monthRange, earnings } from '../services/expenses.js';

const pageSize = 50;

export async function listExpenses(req, res) {
  try {
    const admin = req.user.gym_id;
    const { startDate, endDate } = monthRange(req.query.month);
    const page = Number(req.query.page ?? 1);
    check(Number.isInteger(page) && page >= 1 && page <= 100000, 'Invalid page.');
    const range = { admin, date: { $gte: startDate, $lte: endDate } };
    const [income] = await Finance.aggregate([
      { $match: { ...range, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalRevenue = Math.round((income?.total ?? 0) * 100) / 100;
    const totals = await earnings(admin, startDate, endDate, totalRevenue);
    const rows = await Expense.find({ ...range, voidedAt: null }, 'name description date paise version')
      .sort({ date: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize + 1).lean();
    res.json({ totalRevenue, ...totals, hasMore: rows.length > pageSize,
      rows: rows.slice(0, pageSize).map(({ date, paise, ...row }) => ({
        ...row, date: dateLabel(new Date(+date + INDIA_OFFSET)), amount: paise / 100
      })) });
  } catch (error) { failure(res, error); }
}

export async function addExpense(req, res) {
  try {
    const { requestId } = req.body;
    check(typeof requestId === 'string' && /^[a-f0-9-]{36}$/i.test(requestId), 'Invalid request ID.');
    const fields = expenseFields(req.body);
    const key = { admin: req.user.gym_id, requestId };
    // A retry after a lost response must never deduct the same bill twice.
    const row = await Expense.findOneAndUpdate(key, { $setOnInsert: fields }, { upsert: true, returnDocument: 'after' });
    check(!row.voidedAt && +row.date === +fields.date && row.name === fields.name &&
      row.description === fields.description && row.paise === fields.paise, 'Expense already saved. Refresh the list.', 409);
    res.status(201).json({ id: row.id });
  } catch (error) { failure(res, error); }
}

export async function changeExpense(req, res) {
  try {
    const { version } = req.body;
    check(Number.isSafeInteger(version) && version > 0, 'Invalid version.');
    const changes = req.method === 'DELETE' ? { voidedAt: new Date() } : expenseFields(req.body);
    const key = { admin: req.user.gym_id, _id: req.params.id, voidedAt: null };
    const result = await Expense.updateOne({ ...key, version }, { $set: changes, $inc: { version: 1 } });
    if (!result.matchedCount) {
      check(await Expense.exists(key), 'Expense no longer available.', 404);
      check(false, 'This expense changed. Close and reopen it before saving.', 409);
    }
    res.json({ success: true });
  } catch (error) { failure(res, error); }
}
