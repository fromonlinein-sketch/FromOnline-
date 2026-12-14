import React from 'react';
import { cn } from '@/utils/cn';

export const Button = React.forwardRef(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const base =
      'group relative overflow-hidden inline-flex items-center justify-center font-display uppercase tracking-widest text-xs font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none';

    const variants = {
      primary:
        'bg-form-black text-form-cream hover:bg-form-copper focus:ring-form-black border border-form-black shadow-subtle',
      secondary:
        'bg-form-bone text-form-black hover:bg-form-sand border border-form-border focus:ring-form-dark',
      outline:
        'bg-transparent text-form-black border border-form-black hover:bg-form-black hover:text-form-cream focus:ring-form-black',
      copper:
        'bg-form-copper text-white hover:bg-form-saffron focus:ring-form-copper shadow-subtle',
      ghost:
        'bg-transparent text-form-black hover:bg-black/5 focus:ring-black border-transparent',
      danger:
        'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    };

    const sizes = {
      sm: 'h-9 px-4 text-[10px]',
      md: 'h-12 px-7 text-xs',
      lg: 'h-14 px-9 text-sm',
      icon: 'h-11 w-11 p-0',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              ></path>
            </svg>
            Processing...
          </span>
        ) : (
          <>
            <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
            {/* Elegant light shimmer effect on hover */}
            <span className="absolute inset-0 z-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
