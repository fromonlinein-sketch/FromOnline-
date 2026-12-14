import React from 'react';
import { cn } from '@/utils/cn';

export const Card = ({ children, className, hoverEffect = false, ...props }) => {
  return (
    <div
      className={cn(
        'bg-white border border-form-border/60 transition-all duration-300',
        hoverEffect && 'hover:shadow-elevated hover:-translate-y-1',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
