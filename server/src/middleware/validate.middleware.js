import { ApiError } from '../utils/ApiError.js';

export const validate = (schema) => (req, res, next) => {
  try {
    if (typeof schema === 'function') {
      const result = schema(req.body);
      if (result && !result.isValid) {
        throw new ApiError(400, result.message || 'Validation failed', result.errors || []);
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};
