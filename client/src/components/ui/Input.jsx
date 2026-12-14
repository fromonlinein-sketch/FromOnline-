import React from 'react';
import { cn } from '@/utils/cn';

export const Input = React.forwardRef(
  ({ className, type = 'text', label, error, helperText, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs uppercase tracking-wider font-semibold text-form-black/75">
            {label}
          </label>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'w-full px-4 py-3 bg-white border border-form-border text-sm text-form-black placeholder:text-form-muted focus:outline-none focus:border-form-black focus:ring-1 focus:ring-form-black transition-colors',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
        {helperText && !error && <p className="text-xs text-form-muted">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
