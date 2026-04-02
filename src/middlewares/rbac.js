const AppError = require('../utils/AppError');

/**
 * Role hierarchy map — higher index = more permissions
 */
const ROLE_HIERARCHY = {
  viewer: 0,
  analyst: 1,
  admin: 2,
};

/**
 * Middleware: restrict access to specific roles only
 * Usage: authorize('admin', 'analyst')
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        `Access denied. This resource requires one of the following roles: ${allowedRoles.join(', ')}. Your role: ${req.user.role}`,
        403
      )
    );
  }

  next();
};

/**
 * Middleware: restrict to users with at minimum a certain role level
 * Usage: authorizeMinRole('analyst')  → allows analyst and admin
 */
const authorizeMinRole = (minRole) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }

  const userLevel = ROLE_HIERARCHY[req.user.role] ?? -1;
  const requiredLevel = ROLE_HIERARCHY[minRole] ?? 999;

  if (userLevel < requiredLevel) {
    return next(
      new AppError(
        `Access denied. This resource requires at least the '${minRole}' role. Your role: ${req.user.role}`,
        403
      )
    );
  }

  next();
};

/**
 * Middleware: viewers get read-only access (blocks non-GET requests)
 */
const viewerReadOnly = (req, res, next) => {
  if (req.user && req.user.role === 'viewer' && req.method !== 'GET') {
    return next(new AppError('Viewers have read-only access. This action is not permitted.', 403));
  }
  next();
};

module.exports = { authorize, authorizeMinRole, viewerReadOnly };
