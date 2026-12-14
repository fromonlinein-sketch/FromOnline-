import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

export const ErrorState = ({
  title = 'Something went wrong',
  message = 'Failed to load content from the server. Please try again.',
  onRetry,
  className,
}) => {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center p-12 max-w-md mx-auto', className)}>
      <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h3 className="font-display uppercase tracking-widest text-base font-bold text-form-black mb-1">
        {title}
      </h3>
      <p className="text-sm text-form-muted leading-relaxed mb-6">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};
