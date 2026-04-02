const Record = require('../models/Record');

/**
 * Get total income and expense + net balance
 */
const getSummary = async (filters = {}) => {
  const match = buildMatchFromFilters(filters);

  const result = await Record.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  let totalIncome = 0, totalExpense = 0, incomeCount = 0, expenseCount = 0;
  result.forEach(({ _id, total, count }) => {
    if (_id === 'income') { totalIncome = total; incomeCount = count; }
    if (_id === 'expense') { totalExpense = total; expenseCount = count; }
  });

  return {
    totalIncome: parseFloat(totalIncome.toFixed(2)),
    totalExpense: parseFloat(totalExpense.toFixed(2)),
    netBalance: parseFloat((totalIncome - totalExpense).toFixed(2)),
    incomeCount,
    expenseCount,
    totalTransactions: incomeCount + expenseCount,
  };
};

/**
 * Get totals grouped by category
 */
const getCategoryTotals = async (filters = {}) => {
  const match = buildMatchFromFilters(filters);

  const results = await Record.aggregate([
    { $match: match },
    {
      $group: {
        _id: { type: '$type', category: '$category' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' },
      },
    },
    { $sort: { total: -1 } },
    {
      $group: {
        _id: '$_id.type',
        categories: {
          $push: {
            category: '$_id.category',
            total: { $round: ['$total', 2] },
            count: '$count',
            avgAmount: { $round: ['$avgAmount', 2] },
          },
        },
        typeTotal: { $sum: '$total' },
      },
    },
    {
      $project: {
        _id: 0,
        type: '$_id',
        categories: 1,
        typeTotal: { $round: ['$typeTotal', 2] },
      },
    },
    { $sort: { type: 1 } },
  ]);

  return results;
};

/**
 * Get last N transactions (default: 5)
 */
const getRecentTransactions = async (limit = 5) => {
  return Record.find()
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .limit(limit)
    .select('amount type category date note createdBy createdAt');
};

/**
 * Get monthly summary grouped by year-month
 */
const getMonthlySummary = async (filters = {}) => {
  const match = buildMatchFromFilters(filters);

  const results = await Record.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: { year: '$_id.year', month: '$_id.month' },
        entries: {
          $push: { type: '$_id.type', total: { $round: ['$total', 2] }, count: '$count' },
        },
      },
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        entries: 1,
        income: {
          $let: {
            vars: { inc: { $filter: { input: '$entries', as: 'e', cond: { $eq: ['$$e.type', 'income'] } } } },
            in: { $ifNull: [{ $arrayElemAt: ['$$inc.total', 0] }, 0] },
          },
        },
        expense: {
          $let: {
            vars: { exp: { $filter: { input: '$entries', as: 'e', cond: { $eq: ['$$e.type', 'expense'] } } } },
            in: { $ifNull: [{ $arrayElemAt: ['$$exp.total', 0] }, 0] },
          },
        },
      },
    },
    {
      $addFields: {
        netBalance: { $round: [{ $subtract: ['$income', '$expense'] }, 2] },
        label: {
          $concat: [
            { $toString: '$year' }, '-',
            { $cond: [{ $lt: ['$month', 10] }, { $concat: ['0', { $toString: '$month' }] }, { $toString: '$month' }] },
          ],
        },
      },
    },
    { $sort: { year: -1, month: -1 } },
  ]);

  return results;
};

/**
 * Get income vs expense trend over the last N months
 */
const getTrend = async (months = 6) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0);

  return getMonthlySummary({ startDate: startDate.toISOString() });
};

// ─── Helper ───────────────────────────────────────────────────────────────────
const buildMatchFromFilters = ({ startDate, endDate, type, category } = {}) => {
  const match = {};
  if (type) match.type = type;
  if (category) match.category = { $regex: category, $options: 'i' };
  if (startDate || endDate) {
    match.date = {};
    if (startDate) match.date.$gte = new Date(startDate);
    if (endDate) match.date.$lte = new Date(endDate);
  }
  return match;
};

module.exports = { getSummary, getCategoryTotals, getRecentTransactions, getMonthlySummary, getTrend };
