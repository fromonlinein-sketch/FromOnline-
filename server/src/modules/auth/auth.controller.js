import { asyncHandler } from '../../utils/asyncHandler.js';
import { setTokenCookie, clearTokenCookie } from '../../utils/generateToken.js';
import * as authService from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);
  setTokenCookie(res, token);
  res.status(201).json({
    success: true,
    message: 'Welcome to FORM. Account created successfully.',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser({
    email: req.body.email,
    password: req.body.password,
  });
  setTokenCookie(res, token);
  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { user, token },
  });
});

export const directLogin = asyncHandler(async (req, res) => {
  const { user, token } = await authService.directLoginUser({
    email: req.body.email,
    name: req.body.name,
    phone: req.body.phone,
  });
  setTokenCookie(res, token);
  res.json({
    success: true,
    message: 'Logged in to FROM',
    data: { user, token },
  });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser({
    email: req.body.email,
    password: req.body.password,
    requiredRole: 'admin',
  });
  setTokenCookie(res, token);
  res.json({
    success: true,
    message: 'Welcome to FORM Admin Portal',
    data: { user, token },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
        addresses: req.user.addresses,
      },
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  res.json({ success: true, ...result });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { user, token } = await authService.resetPassword(req.params.token, req.body.password);
  setTokenCookie(res, token);
  res.json({
    success: true,
    message: 'Password reset successful',
    data: { user, token },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(
    req.user._id,
    req.body.currentPassword,
    req.body.newPassword
  );
  res.json({ success: true, ...result });
});
