const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middlewares/auth');
const { authorizeMinRole } = require('../middlewares/rbac');

// All dashboard routes require at least analyst role
router.use(authenticate);
router.use(authorizeMinRole('analyst'));

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Analytics and summary endpoints (Analyst, Admin)
 */

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get total income, expense, net balance, and transaction counts
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *     responses:
 *       200:
 *         description: Financial summary
 */
router.get('/summary', dashboardController.getSummary);

/**
 * @swagger
 * /dashboard/categories:
 *   get:
 *     summary: Get totals grouped by category and type
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Category-wise breakdown
 */
router.get('/categories', dashboardController.getCategoryTotals);

/**
 * @swagger
 * /dashboard/recent:
 *   get:
 *     summary: Get the most recent transactions
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 5, maximum: 20 }
 *     responses:
 *       200:
 *         description: Recent transactions list
 */
router.get('/recent', dashboardController.getRecentTransactions);

/**
 * @swagger
 * /dashboard/monthly:
 *   get:
 *     summary: Get monthly income vs expense summary
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Monthly grouped data
 */
router.get('/monthly', dashboardController.getMonthlySummary);

/**
 * @swagger
 * /dashboard/trend:
 *   get:
 *     summary: Get income vs expense trend for the last N months
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: months
 *         schema: { type: integer, default: 6, maximum: 24 }
 *     responses:
 *       200:
 *         description: Trend data
 */
router.get('/trend', dashboardController.getTrend);

module.exports = router;
