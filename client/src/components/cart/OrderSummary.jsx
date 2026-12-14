import React from 'react';
import { useCartStore } from '@/store/cart.store';
import { formatPrice } from '@/utils/formatPrice';

export const OrderSummary = ({ isDrawer = false, paymentMethod = 'COD' }) => {
  const { getSubtotal, coupon } = useCartStore();
  const subtotal = getSubtotal();

  const couponDiscount = coupon?.discountAmount || 0;
  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);

  // 5% automatic prepaid discount
  const prepaidDiscount =
    paymentMethod === 'RAZORPAY' ? Math.round((discountedSubtotal * 5) / 100) : 0;

  const shipping = 0; // Free shipping
  const total = Math.max(0, discountedSubtotal - prepaidDiscount + shipping);

  return (
    <div className={`space-y-2 text-xs font-mono ${isDrawer ? '' : 'bg-white p-6 border border-form-border'}`}>
      <div className="flex items-center justify-between text-form-black">
        <span>Subtotal</span>
        <span className="font-semibold">{formatPrice(subtotal)}</span>
      </div>

      {couponDiscount > 0 && (
        <div className="flex items-center justify-between text-emerald-600 font-semibold">
          <span>Coupon ({coupon.code})</span>
          <span>-{formatPrice(couponDiscount)}</span>
        </div>
      )}

      {paymentMethod === 'RAZORPAY' && (
        <div className="flex items-center justify-between text-emerald-600 font-semibold">
          <span>5% Prepaid Savings</span>
          <span>-{formatPrice(prepaidDiscount)}</span>
        </div>
      )}

      <div className="flex items-center justify-between text-form-muted">
        <span>Shipping</span>
        <span className="text-emerald-600 font-semibold uppercase">FREE</span>
      </div>

      <div className="border-t border-form-border/60 pt-2 flex items-center justify-between text-sm font-bold text-form-black">
        <span>Total</span>
        <span className="text-base text-form-copper">{formatPrice(total)}</span>
      </div>
    </div>
  );
};
