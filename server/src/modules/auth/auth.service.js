import { User } from '../users/user.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateToken } from '../../utils/generateToken.js';
import { sendEmail } from '../../utils/sendEmail.js';

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value) {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const registerUser = async ({ name, email, password, phone }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(400, 'An account with this email address already exists');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = generateToken(user._id, user.role);
  return {
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone },
    token,
  };
};

export const directLoginUser = async ({ email, name, phone }) => {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address');
  }

  const normalizedEmail = email.trim().toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
    }
    if (user.role === 'admin') {
      throw new ApiError(403, 'Please use the Admin Portal (/admin/login) for admin access.');
    }
    if (name && name.trim() && user.name !== name.trim()) {
      user.name = name.trim();
      await user.save();
    }
  } else {
    const derivedName = name?.trim() || normalizedEmail.split('@')[0];
    user = await User.create({
      name: derivedName,
      email: normalizedEmail,
      password: randomHex(16),
      phone: phone?.trim() || '',
      role: 'customer',
    });
  }

  const token = generateToken(user._id, user.role);
  return {
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone },
    token,
  };
};

export const loginUser = async ({ email, password, requiredRole }) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
  }

  if (requiredRole && user.role !== requiredRole) {
    throw new ApiError(403, `Access denied: this portal requires ${requiredRole} credentials`);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id, user.role);
  return {
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone },
    token,
  };
};

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // For security, don't disclose whether email exists
    return { message: 'If an account exists with this email, password reset instructions have been sent.' };
  }

  const resetToken = randomHex(32);
  user.resetPasswordToken = await sha256Hex(resetToken);
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'FORM — Reset Your Password',
    text: `You requested a password reset. Please click: ${resetUrl}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #0c0c0e; color: #f4f1ea;">
        <h1 style="letter-spacing: 0.2em; font-size: 24px; text-transform: uppercase;">FORM</h1>
        <p style="color: #a0a0a8;">Password Reset Request</p>
        <p>You requested to reset your password. Click the link below to proceed:</p>
        <a href="${resetUrl}" style="display: inline-block; background: #c85a2b; color: #fff; padding: 12px 24px; text-decoration: none; font-weight: bold; margin: 16px 0;">RESET PASSWORD</a>
        <p style="font-size: 12px; color: #888;">This link will expire in 60 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `,
  });

  return { message: 'Password reset link sent to your email.' };
};

export const resetPassword = async (token, newPassword) => {
  const hashedToken = await sha256Hex(token);
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset link');
  }

  user.password = newPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  const authToken = generateToken(user._id, user.role);
  return {
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    token: authToken,
  };
};

export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(400, 'Current password is incorrect');

  user.password = newPassword;
  await user.save();
  return { message: 'Password updated successfully' };
};
