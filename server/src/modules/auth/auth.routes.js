import express from 'express';
import {
  register,
  login,
  directLogin,
  adminLogin,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
} from './auth.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authRateLimiter } from '../../middleware/rateLimit.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { validateRegister, validateLogin } from './auth.validation.js';

const router = express.Router();

router.post('/register', authRateLimiter, validate(validateRegister), register);
router.post('/login', authRateLimiter, validate(validateLogin), login);
router.post('/direct-login', authRateLimiter, directLogin);
router.post('/admin/login', authRateLimiter, validate(validateLogin), adminLogin);
router.get('/me', authenticate, getCurrentUser);
router.post('/logout', logout);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password/:token', authRateLimiter, resetPassword);
router.post('/change-password', authenticate, changePassword);

export default router;
