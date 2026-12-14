import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import { ENV } from '../config/env.js';
import { User } from '../modules/users/user.model.js';

export const authenticate = async (req, res, next) => {
  try {
    let token = req.cookies?.form_token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError(401, 'Authentication token required');
    }

    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      throw new ApiError(401, 'User not found or token expired');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Account is deactivated');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Invalid or expired session. Please login again.'));
    }
    next(err);
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.form_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, ENV.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }
    next();
  } catch (err) {
    // Guest continues without error
    next();
  }
};
