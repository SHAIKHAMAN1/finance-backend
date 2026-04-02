const dashboardService = require('../services/dashboardService');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

const getSummary = catchAsync(async (req, res) => {
  const data = await dashboardService.getSummary(req.query);
  sendSuccess(res, 200, 'Dashboard summary retrieved successfully', data);
});

const getCategoryTotals = catchAsync(async (req, res) => {
  const data = await dashboardService.getCategoryTotals(req.query);
  sendSuccess(res, 200, 'Category totals retrieved successfully', { categories: data });
});

const getRecentTransactions = catchAsync(async (req, res) => {
  const limit = parseInt(req.query.limit) || 5;
  const records = await dashboardService.getRecentTransactions(Math.min(limit, 20));
  sendSuccess(res, 200, 'Recent transactions retrieved successfully', { records });
});

const getMonthlySummary = catchAsync(async (req, res) => {
  const data = await dashboardService.getMonthlySummary(req.query);
  sendSuccess(res, 200, 'Monthly summary retrieved successfully', { monthly: data });
});

const getTrend = catchAsync(async (req, res) => {
  const months = parseInt(req.query.months) || 6;
  const data = await dashboardService.getTrend(Math.min(months, 24));
  sendSuccess(res, 200, `Income vs Expense trend for the last ${months} months`, { trend: data });
});

module.exports = { getSummary, getCategoryTotals, getRecentTransactions, getMonthlySummary, getTrend };
