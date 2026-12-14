import { Coupon } from './coupon.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Validate coupon for a given cart subtotal
export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, cartTotal } = req.body;
  if (!code) throw new ApiError(400, 'Coupon code is required');

  const coupon = await Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true });
  if (!coupon) throw new ApiError(404, 'Invalid coupon code');

  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    throw new ApiError(400, 'This coupon has expired');
  }

  if (coupon.usageLimit && coupon.timesUsed >= coupon.usageLimit) {
    throw new ApiError(400, 'Coupon usage limit reached');
  }

  const total = Number(cartTotal) || 0;
  if (total < coupon.minOrderValue) {
    throw new ApiError(400, `Minimum cart value of ₹${coupon.minOrderValue} required for this coupon`);
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((total * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }
  } else {
    discount = Math.min(coupon.discountValue, total);
  }

  res.json({
    success: true,
    message: `Coupon "${coupon.code}" applied: ₹${discount} off`,
    data: {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: discount,
    },
  });
});

// Admin: Get all coupons
export const getAllCouponsAdmin = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, data: coupons });
});

// Admin: Create coupon
export const createCoupon = asyncHandler(async (req, res) => {
  const { code, description, discountType, discountValue, minOrderValue, maxDiscountAmount, expiryDate, usageLimit, isActive } = req.body;
  const existing = await Coupon.findOne({ code: code.toUpperCase() });
  if (existing) throw new ApiError(400, 'A coupon with this code already exists');

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    description: description || '',
    discountType: discountType || 'percentage',
    discountValue: Number(discountValue),
    minOrderValue: Number(minOrderValue) || 0,
    maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
    expiryDate: expiryDate ? new Date(expiryDate) : null,
    usageLimit: usageLimit ? Number(usageLimit) : null,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, message: 'Coupon created', data: coupon });
});

// Admin: Update coupon
export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.json({ success: true, message: 'Coupon updated', data: coupon });
});

// Admin: Delete coupon
export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.json({ success: true, message: 'Coupon deleted' });
});
