import React from 'react';
import { cn } from '@/utils/cn';

export const Badge = ({ children, variant = 'default', className, ...props }) => {
  const variants = {
    default: 'bg-form-bone text-form-black border border-form-border',
    copper: 'bg-form-copper/10 text-form-copper border border-form-copper/30',
    saffron: 'bg-form-saffron/10 text-form-saffron border border-form-saffron/30',
    dark: 'bg-form-black text-form-bone border border-form-dark',
    success: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
    danger: 'bg-rose-500/10 text-rose-600 border border-rose-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] uppercase font-mono tracking-wider font-semibold',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
