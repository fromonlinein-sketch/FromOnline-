import React from 'react';
import { cn } from '@/utils/cn';

export const Loader = ({ size = 'md', className, text }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center p-6 gap-3', className)}>
      <div
        className={cn(
          'animate-spin rounded-full border-2 border-form-sand border-t-form-black',
          sizes[size]
        )}
      />
      {text && <p className="text-xs uppercase font-mono tracking-wider text-form-muted">{text}</p>}
    </div>
  );
};
