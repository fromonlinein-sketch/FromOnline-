import React, { useState } from 'react';
import { couponsApi } from '@/api/coupons.api';
import { useCartStore } from '@/store/cart.store';
import { useUIStore } from '@/store/ui.store';
import { Tag, X } from 'lucide-react';

export const CouponInput = () => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { coupon, applyCoupon, removeCoupon, getSubtotal } = useCartStore();
  const { addToast } = useUIStore();
  const subtotal = getSubtotal();

  const handleApply = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    try {
      setIsLoading(true);
      const res = await couponsApi.validateCoupon(code, subtotal);
      if (res?.data) {
        applyCoupon(res.data);
        addToast({
          type: 'success',
          title: 'Coupon Applied',
          message: res.message || `Saved ₹${res.data.discountAmount}`,
        });
        setCode('');
      }
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (coupon) {
    return (
      <div className="flex items-center justify-between px-3 py-2 bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-800">
        <div className="flex items-center gap-2">
          <Tag className="w-3.5 h-3.5" />
          <span className="font-bold">{coupon.code}</span>
          <span>(-₹{coupon.discountAmount})</span>
        </div>
        <button
          onClick={removeCoupon}
          className="text-emerald-700 hover:text-rose-600 p-0.5"
          title="Remove coupon"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleApply} className="flex gap-2">
      <div className="relative flex-1">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Promo / Coupon Code"
          className="w-full px-3 py-2 bg-white border border-form-border text-xs uppercase font-mono tracking-wider focus:outline-none focus:border-form-black"
        />
      </div>
      <button
        type="submit"
        disabled={isLoading || !code.trim()}
        className="px-4 py-2 bg-form-black text-white text-[11px] font-display uppercase tracking-widest font-bold hover:bg-form-copper disabled:opacity-50 transition-colors"
      >
        {isLoading ? '...' : 'Apply'}
      </button>
    </form>
  );
};
