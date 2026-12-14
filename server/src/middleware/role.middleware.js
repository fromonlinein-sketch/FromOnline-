import { ApiError } from '../utils/ApiError.js';

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, `Access denied: restricted to ${roles.join(', ')} role`));
    }

    next();
  };
};

export const requireAdmin = requireRole('admin');
