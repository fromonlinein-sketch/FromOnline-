import React from 'react';
import { formatPrice } from '@/utils/formatPrice';
import { useUIStore } from '@/store/ui.store';
import { cn } from '@/utils/cn';

export const PriceTag = ({ price, compareAtPrice, size = 'sm', className }) => {
  const currency = useUIStore((s) => s.currency);
  const hasDiscount = compareAtPrice && compareAtPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;

  const sizeClasses = {
    sm: 'text-xs sm:text-sm',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
  };

  return (
    <div className={cn('flex items-baseline gap-2 font-mono', className)}>
      <span className={cn('font-bold text-form-black', sizeClasses[size])}>
        {formatPrice(price, currency)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-[11px] text-form-muted line-through">
            {formatPrice(compareAtPrice, currency)}
          </span>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
            {discountPercent}% OFF
          </span>
        </>
      )}
    </div>
  );
};
