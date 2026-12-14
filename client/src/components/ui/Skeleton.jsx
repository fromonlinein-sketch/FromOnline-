import React from 'react';
import { cn } from '@/utils/cn';

export const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={cn('animate-pulse bg-form-sand/40', className)}
      {...props}
    />
  );
};
