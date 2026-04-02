const Record = require('../models/Record');
const AppError = require('../utils/AppError');

const SORT_MAP = {
  date: { date: 1 },
  '-date': { date: -1 },
  amount: { amount: 1 },
  '-amount': { amount: -1 },
};

/**
 * Build filter object from query params
 */
const buildFilter = ({ type, category, startDate, endDate, search }) => {
  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = { $regex: category, $options: 'i' };
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }
  if (search) {
    filter.$or = [
      { note: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }
  return filter;
};

/**
 * Create a new financial record
 */
const createRecord = async (data, userId) => {
  const record = await Record.create({ ...data, createdBy: userId });
  return record.populate('createdBy', 'name email role');
};

/**
 * Get all records with filters + pagination
 */
const getRecords = async (queryParams, userRole, userId) => {
  const { page = 1, limit = 10, sort = '-date', ...filters } = queryParams;
  const skip = (page - 1) * limit;

  const filter = buildFilter(filters);

  // Viewers and analysts see all records; if needed, scope to own records:
  // if (userRole === 'viewer') filter.createdBy = userId;

  const sortObj = SORT_MAP[sort] || { date: -1 };

  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate('createdBy', 'name email role')
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit)),
    Record.countDocuments(filter),
  ]);

  return {
    records,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single record by ID
 */
const getRecordById = async (id) => {
  const record = await Record.findById(id).populate('createdBy', 'name email role');
  if (!record) throw new AppError('Financial record not found.', 404);
  return record;
};

/**
 * Update a record (admin only, or owner analyst)
 */
const updateRecord = async (id, updates, userId, userRole) => {
  const record = await Record.findById(id);
  if (!record) throw new AppError('Financial record not found.', 404);

  if (userRole !== 'admin' && record.createdBy.toString() !== userId.toString()) {
    throw new AppError('You can only update your own records.', 403);
  }

  const updated = await Record.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name email role');

  return updated;
};

/**
 * Soft-delete a record
 */
const deleteRecord = async (id, userId, userRole) => {
  const record = await Record.findById(id);
  if (!record) throw new AppError('Financial record not found.', 404);

  if (userRole !== 'admin' && record.createdBy.toString() !== userId.toString()) {
    throw new AppError('You can only delete your own records.', 403);
  }

  await Record.findByIdAndUpdate(id, { isDeleted: true });
  return { id };
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
