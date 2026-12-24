import Finance from '../models/finance.js';
import Subscription from '../models/subscription.js';
import User from '../models/user.js';
import { earnings } from '../services/expenses.js';
import { check, DAY, failure, INDIA_OFFSET, parseDay, today } from '../services/planTerms.js';

// Helper function to get date range based on period
export function getDateRange(period, now = new Date()) {
  // Apply calendar boundaries in the gym's timezone, independent of the server.
  const startDate = new Date(+now + INDIA_OFFSET);
  const endDate = new Date(startDate);

  switch (period) {
    case 'current_month':
      startDate.setUTCDate(1);
      startDate.setUTCHours(0, 0, 0, 0);
      endDate.setUTCHours(23, 59, 59, 999);
      break;
    case 'last_month':
      startDate.setUTCDate(1);
      startDate.setUTCMonth(startDate.getUTCMonth() - 1);
      startDate.setUTCHours(0, 0, 0, 0);
      endDate.setUTCDate(0); // Last day of previous month
      endDate.setUTCHours(23, 59, 59, 999);
      break;
    case 'last_6_months':
    case 'last_year': {
      // Clamp the day before moving to a shorter month (including leap day).
      const months = period === 'last_year' ? 12 : 6;
      const day = startDate.getUTCDate();
      startDate.setUTCMonth(startDate.getUTCMonth() - months + 1, 0);
      startDate.setUTCDate(Math.min(day, startDate.getUTCDate()));
      startDate.setUTCHours(0, 0, 0, 0);
      endDate.setUTCHours(23, 59, 59, 999);
      break;
    }
    default:
      startDate.setUTCDate(1);
      startDate.setUTCHours(0, 0, 0, 0);
      endDate.setUTCHours(23, 59, 59, 999);
  }

  return { startDate: new Date(+startDate - INDIA_OFFSET), endDate: new Date(+endDate - INDIA_OFFSET) };
}

function customDateRange(start, end) {
  const first = parseDay(start, 'Choose a valid start date.');
  const last = parseDay(end, 'Choose a valid end date.');
  check(first <= last, 'End date must be on or after the start date.');
  return { startDate: new Date(+first - INDIA_OFFSET), endDate: new Date(+last + DAY - INDIA_OFFSET - 1) };
}

async function countActiveMembers(gym_id) {
  const day = today();
  // Count each approved member once, including plans bought in earlier months.
  const [result] = await Subscription.aggregate([
    { $match: { gym_id, start_date: { $lte: day }, end_date: { $gte: day } } },
    { $group: { _id: '$user' } },
    { $lookup: {
      from: User.collection.name, localField: '_id', foreignField: '_id', as: 'member',
      pipeline: [{ $match: { gym_id, is_approved: true } }, { $project: { _id: 1 } }]
    } },
    { $match: { 'member.0': { $exists: true } } },
    { $count: 'count' }
  ]);
  return result?.count ?? 0;
}

async function financeSummary(admin, startDate, endDate) {
  // One pass over the period, independent of which transaction page is open.
  const [groups] = await Finance.aggregate([
    { $match: { admin, type: 'income', date: { $gte: startDate, $lte: endDate } } },
    { $facet: {
      plans: [
        { $group: {
          _id: '$plan',
          paise: { $sum: { $round: [{ $multiply: ['$amount', 100] }, 0] } },
          count: { $sum: 1 }
        } },
        { $sort: { paise: -1, _id: 1 } }
      ],
      methods: [
        { $match: { amount: { $gt: 0 } } },
        { $group: { _id: '$method', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }
      ]
    } }
  ]);
  const chartData = groups.plans.map(row => ({
    plan: row._id || 'Unknown', revenue: row.paise / 100, count: row.count
  }));
  const totalRecords = groups.plans.reduce((sum, row) => sum + row.count, 0);
  const totalRevenue = groups.plans.reduce((sum, row) => sum + row.paise, 0) / 100;
  return {
    totalRevenue,
    ...await earnings(admin, startDate, endDate, totalRevenue),
    highestRevenuePlan: chartData[0] ?? null,
    paymentMethods: groups.methods.map(row => ({ method: row._id, count: row.count })),
    chartData,
    summary: { totalRecords, totalRevenue, averageRevenue: totalRecords ? totalRevenue / totalRecords : 0 }
  };
}

function summaryFields(figures) {
  return {
    subscriptions: figures.summary.totalRecords,
    totalRevenue: figures.totalRevenue,
    totalExpenses: figures.totalExpenses,
    netEarnings: figures.netEarnings,
    topPlan: figures.highestRevenuePlan?.plan ?? null,
    topPlanRevenue: figures.highestRevenuePlan?.revenue ?? 0,
    paymentMethods: figures.paymentMethods
  };
}

export async function getDashboardFinance(req, res) {
  const admin = req.user.gym_id;
  const { startDate, endDate } = getDateRange('current_month');
  try {
    const [figures, activeMembers] = await Promise.all([
      financeSummary(admin, startDate, endDate),
      countActiveMembers(admin)
    ]);
    res.json({ ...summaryFields(figures), activeMembers });
  } catch {
    res.status(500).json({ success: false, message: 'Could not load monthly figures.' });
  }
}

const pageSize = 20;

async function transactions(admin, startDate, endDate, page) {
  const rows = await Finance.find({ admin, type: 'income', date: { $gte: startDate, $lte: endDate } })
    .select('user plan amount method date description')
    .sort({ date: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize + 1)
    .populate({ path: 'user', match: { gym_id: admin }, select: 'name serial_no' }).lean();
  return {
    hasMore: rows.length > pageSize,
    tableData: rows.slice(0, pageSize).map(record => ({
      id: record._id,
      memberName: record.user?.name || 'Unknown',
      memberRollNo: record.user?.serial_no || 'N/A',
      plan: record.plan,
      amount: record.amount,
      method: record.method,
      date: record.date,
      description: record.description
    }))
  };
}

export async function getFinanceData(req, res) {
  try {
    const { period = 'current_month', view = 'all', start, end } = req.query;
    const admin = req.user.gym_id;
    const page = Number(req.query.page ?? 1);
    check(['current_month', 'last_month', 'last_6_months', 'last_year', 'custom'].includes(period), 'Invalid period.');
    check(['all', 'summary', 'transactions'].includes(view), 'Invalid report.');
    check(Number.isSafeInteger(page) && page > 0 && page <= 100000, 'Invalid page.');
    const { startDate, endDate } = period === 'custom' ? customDateRange(start, end) : getDateRange(period);
    const [figures, records] = await Promise.all([
      view !== 'transactions' && financeSummary(admin, startDate, endDate),
      view !== 'summary' && transactions(admin, startDate, endDate, page)
    ]);
    const summary = view === 'summary' ? summaryFields(figures) : figures;
    res.json({ success: true, data: { period, startDate, endDate, ...summary, ...records } });
  } catch (error) {
    failure(res, error);
  }
}

// Get all available periods summary
export const getFinanceSummary = async (req, res) => {
  try {
    const gymId = req.user.gym_id; // Use authenticated user's gym_id

    const periods = ['current_month', 'last_month', 'last_6_months', 'last_year'];
    const summary = {};

    for (const period of periods) {
      const { startDate, endDate } = getDateRange(period);
      
      const totalRevenue = await Finance.aggregate([
        {
          $match: {
            admin: gymId,
            date: { $gte: startDate, $lte: endDate },
            type: 'income'
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        }
      ]);

      const revenue = Math.round((totalRevenue[0]?.total ?? 0) * 100) / 100;
      summary[period] = {
        ...await earnings(gymId, startDate, endDate, revenue),
        totalRevenue: revenue,
        totalRecords: totalRevenue.length > 0 ? totalRevenue[0].count : 0
      };
    }

    res.status(200).json({
      success: true,
      summary
    });

  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

