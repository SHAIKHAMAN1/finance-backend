const recordService = require('../services/recordService');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

const createRecord = catchAsync(async (req, res) => {
  const record = await recordService.createRecord(req.body, req.user._id);
  sendSuccess(res, 201, 'Financial record created successfully', { record });
});

const getRecords = catchAsync(async (req, res) => {
  const { records, meta } = await recordService.getRecords(req.query, req.user.role, req.user._id);
  sendSuccess(res, 200, 'Financial records retrieved successfully', { records }, meta);
});

const getRecordById = catchAsync(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);
  sendSuccess(res, 200, 'Financial record retrieved successfully', { record });
});

const updateRecord = catchAsync(async (req, res) => {
  const record = await recordService.updateRecord(req.params.id, req.body, req.user._id, req.user.role);
  sendSuccess(res, 200, 'Financial record updated successfully', { record });
});

const deleteRecord = catchAsync(async (req, res) => {
  await recordService.deleteRecord(req.params.id, req.user._id, req.user.role);
  sendSuccess(res, 200, 'Financial record deleted successfully');
});

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
