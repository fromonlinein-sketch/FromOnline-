import React from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

export const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are currently no items matching your criteria.',
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center p-12 max-w-md mx-auto', className)}>
      <div className="w-16 h-16 rounded-full bg-form-sand/40 flex items-center justify-center text-form-muted mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="font-display uppercase tracking-widest text-base font-bold text-form-black mb-1">
        {title}
      </h3>
      <p className="text-sm text-form-muted leading-relaxed mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
