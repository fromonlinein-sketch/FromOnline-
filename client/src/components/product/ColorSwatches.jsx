import React from 'react';
import { cn } from '@/utils/cn';

export const ColorSwatches = ({
  colors = [],
  selectedIndex = 0,
  onSelect,
  size = 'md',
  className,
}) => {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
  };

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {colors.map((color, idx) => {
        const isSelected = selectedIndex === idx;
        return (
          <button
            key={idx}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelect && onSelect(idx);
            }}
            title={color.name}
            style={{ backgroundColor: color.hex || '#000000' }}
            className={cn(
              'rounded-full border transition-all duration-200',
              sizeClasses[size],
              isSelected
                ? 'ring-2 ring-offset-2 ring-form-black scale-110'
                : 'border-black/20 hover:scale-105'
            )}
          />
        );
      })}
    </div>
  );
};
