import React from 'react';
import { cn } from '@/utils/cn';

export const SectionHeader = ({
  number, // e.g. "01"
  label, // e.g. "New Arrivals"
  title, // e.g. "LATEST SACRED SILHOUETTES"
  subtitle, // e.g. "Engineered with 280-450 GSM pure Indian combed cotton."
  centered = true,
  className,
}) => {
  return (
    <div
      className={cn(
        'mb-12 md:mb-16',
        centered ? 'text-center max-w-2xl mx-auto' : 'text-left max-w-2xl',
        className
      )}
    >
      {(number || label) && (
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-form-copper font-semibold mb-2 justify-center">
          {number && <span>{number}</span>}
          {number && label && <span>/</span>}
          {label && <span>{label}</span>}
        </div>
      )}
      {title && (
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl uppercase tracking-wider text-form-black leading-tight mb-3">
          {title}
        </h2>
      )}
      {subtitle && (
        <p className="text-sm md:text-base text-form-muted leading-relaxed font-sans">
          {subtitle}
        </p>
      )}
    </div>
  );
};
