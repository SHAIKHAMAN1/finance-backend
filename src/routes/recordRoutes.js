const express = require('express');
const router = express.Router();
const recordController = require('../controllers/recordController');
const { authenticate } = require('../middlewares/auth');
const { authorize, viewerReadOnly } = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const { createRecordSchema, updateRecordSchema, recordQuerySchema } = require('../validations/recordValidation');

router.use(authenticate);
router.use(viewerReadOnly); // Viewers cannot POST/PATCH/DELETE

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial records CRUD
 */

/**
 * @swagger
 * /records:
 *   get:
 *     summary: Get all financial records with filters and pagination
 *     tags: [Records]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [date, -date, amount, -amount], default: -date }
 *     responses:
 *       200:
 *         description: Paginated list of records
 */
router.get('/', validate(recordQuerySchema, 'query'), recordController.getRecords);

/**
 * @swagger
 * /records/{id}:
 *   get:
 *     summary: Get a single financial record by ID
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record data
 *       404:
 *         description: Not found
 */
router.get('/:id', recordController.getRecordById);

/**
 * @swagger
 * /records:
 *   post:
 *     summary: Create a new financial record (Analyst, Admin)
 *     tags: [Records]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category]
 *             properties:
 *               amount: { type: number, example: 5000 }
 *               type: { type: string, enum: [income, expense] }
 *               category: { type: string, example: salary }
 *               date: { type: string, format: date, example: "2024-01-15" }
 *               note: { type: string, example: "Monthly salary" }
 *     responses:
 *       201:
 *         description: Record created
 *       403:
 *         description: Viewer access denied
 */
router.post('/', authorize('analyst', 'admin'), validate(createRecordSchema), recordController.createRecord);

/**
 * @swagger
 * /records/{id}:
 *   patch:
 *     summary: Update a financial record (Analyst owns it, or Admin)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount: { type: number }
 *               type: { type: string, enum: [income, expense] }
 *               category: { type: string }
 *               date: { type: string, format: date }
 *               note: { type: string }
 *     responses:
 *       200:
 *         description: Record updated
 */
router.patch('/:id', authorize('analyst', 'admin'), validate(updateRecordSchema), recordController.updateRecord);

/**
 * @swagger
 * /records/{id}:
 *   delete:
 *     summary: Delete a financial record (Admin only)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record deleted
 */
router.delete('/:id', authorize('admin'), recordController.deleteRecord);

module.exports = router;
