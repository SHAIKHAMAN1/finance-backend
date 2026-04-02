const authService = require('../services/authService');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/apiResponse');

const register = catchAsync(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  sendSuccess(res, 201, 'Account created successfully', { user, token });
});

const login = catchAsync(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  sendSuccess(res, 200, 'Login successful', { user, token });
});

const getProfile = catchAsync(async (req, res) => {
  const user = await authService.getProfile(req.user._id);
  sendSuccess(res, 200, 'Profile retrieved successfully', { user });
});

module.exports = { register, login, getProfile };
