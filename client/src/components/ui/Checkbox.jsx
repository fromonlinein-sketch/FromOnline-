import React from 'react';
import { cn } from '@/utils/cn';

export const Checkbox = React.forwardRef(
  ({ className, label, error, ...props }, ref) => {
    return (
      <label className="inline-flex items-center gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          ref={ref}
          className={cn(
            'w-4 h-4 rounded-none border border-form-border text-form-black focus:ring-form-black cursor-pointer',
            className
          )}
          {...props}
        />
        {label && <span className="text-xs text-form-black/90 font-medium">{label}</span>}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
