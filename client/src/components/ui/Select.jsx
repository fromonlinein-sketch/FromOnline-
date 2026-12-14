import React from 'react';
import { cn } from '@/utils/cn';

export const Select = React.forwardRef(
  ({ className, label, error, options = [], children, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs uppercase tracking-wider font-semibold text-form-black/75">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={cn(
            'w-full px-4 py-3 bg-white border border-form-border text-sm text-form-black focus:outline-none focus:border-form-black focus:ring-1 focus:ring-form-black transition-colors appearance-none cursor-pointer',
            error && 'border-rose-500',
            className
          )}
          {...props}
        >
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
