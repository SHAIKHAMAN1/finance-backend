const userService = require('../services/userService');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

const getAllUsers = catchAsync(async (req, res) => {
  const { users, meta } = await userService.getAllUsers(req.query);
  sendSuccess(res, 200, 'Users retrieved successfully', { users }, meta);
});

const getUserById = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  sendSuccess(res, 200, 'User retrieved successfully', { user });
});

const updateUser = catchAsync(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body, req.user._id);
  sendSuccess(res, 200, 'User updated successfully', { user });
});

const assignRole = catchAsync(async (req, res) => {
  const user = await userService.assignRole(req.params.id, req.body.role, req.user._id);
  sendSuccess(res, 200, `Role '${req.body.role}' assigned to ${user.name}`, { user });
});

const toggleUserStatus = catchAsync(async (req, res) => {
  const user = await userService.toggleUserStatus(req.params.id, req.user._id);
  const action = user.isActive ? 'activated' : 'deactivated';
  sendSuccess(res, 200, `User account ${action} successfully`, { user });
});

const deleteUser = catchAsync(async (req, res) => {
  await userService.deleteUser(req.params.id, req.user._id);
  sendSuccess(res, 200, 'User deleted successfully');
});

module.exports = { getAllUsers, getUserById, updateUser, assignRole, toggleUserStatus, deleteUser };
