import React from 'react';
import { cn } from '@/utils/cn';

export const SizeSelector = ({
  sizes = [],
  selectedSize,
  onSelect,
  variantStockMap = {}, // { 'S': 10, 'M': 0 }
  className,
}) => {
  return (
    <div className={cn('flex flex-wrap gap-2.5', className)}>
      {sizes.map((size) => {
        const isSelected = selectedSize === size;
        const stock = variantStockMap[size];
        const isOutOfStock = stock !== undefined && stock <= 0;

        return (
          <button
            key={size}
            disabled={isOutOfStock}
            onClick={() => onSelect(size)}
            className={cn(
              'min-w-11 h-11 px-3 border font-mono text-xs uppercase font-semibold flex items-center justify-center transition-all duration-200 relative',
              isSelected
                ? 'bg-form-black text-white border-form-black'
                : 'bg-white text-form-black border-form-border hover:border-form-black',
              isOutOfStock &&
                'opacity-40 line-through bg-form-bone border-dashed cursor-not-allowed hover:border-form-border'
            )}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
};
