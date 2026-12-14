import React from 'react';
import { cn } from '@/utils/cn';

export const Section = ({
  children,
  className,
  containerClassName,
  bg = 'default',
  id,
  fullWidth = false,
}) => {
  const bgClasses = {
    default: 'bg-transparent',
    cream: 'bg-form-cream',
    bone: 'bg-form-bone border-y border-form-border/60',
    charcoal: 'bg-form-charcoal text-form-bone border-y border-form-border',
    black: 'bg-form-black text-form-bone',
  };

  return (
    <section id={id} className={cn('py-16 md:py-24', bgClasses[bg], className)}>
      {fullWidth ? (
        children
      ) : (
        <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8', containerClassName)}>
          {children}
        </div>
      )}
    </section>
  );
};
