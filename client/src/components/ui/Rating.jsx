import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Rating = ({ value = 5, max = 5, size = 'sm', className }) => {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizeClasses[size],
            i < value ? 'fill-form-gold text-form-gold' : 'text-form-sand fill-transparent'
          )}
        />
      ))}
    </div>
  );
};
