const User = require('../models/User');
const AppError = require('../utils/AppError');

/**
 * Get all users with optional filtering and pagination
 */
const getAllUsers = async (query = {}) => {
  const { page = 1, limit = 10, role, isActive, search } = query;
  const skip = (page - 1) * limit;

  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const [users, total] = await Promise.all([
    User.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  return {
    users,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single user by ID
 */
const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

/**
 * Update a user's details (admin only)
 */
const updateUser = async (id, updates, requesterId) => {
  if (id === requesterId.toString() && updates.role) {
    throw new AppError('You cannot change your own role.', 403);
  }

  const user = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

/**
 * Assign a role to a user
 */
const assignRole = async (id, role, requesterId) => {
  if (id === requesterId.toString()) {
    throw new AppError('You cannot change your own role.', 403);
  }
  const user = await User.findByIdAndUpdate(id, { role }, { new: true, runValidators: true });
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

/**
 * Toggle user active status
 */
const toggleUserStatus = async (id, requesterId) => {
  if (id === requesterId.toString()) {
    throw new AppError('You cannot deactivate your own account.', 403);
  }

  const user = await User.findById(id);
  if (!user) throw new AppError('User not found.', 404);

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  return user;
};

/**
 * Delete a user (admin only, cannot delete self)
 */
const deleteUser = async (id, requesterId) => {
  if (id === requesterId.toString()) {
    throw new AppError('You cannot delete your own account.', 403);
  }
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

module.exports = { getAllUsers, getUserById, updateUser, assignRole, toggleUserStatus, deleteUser };
