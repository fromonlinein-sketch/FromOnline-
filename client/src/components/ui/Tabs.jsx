import React from 'react';
import { cn } from '@/utils/cn';

export const Tabs = ({ tabs = [], activeTab, onChange, className }) => {
  return (
    <div className={cn('flex items-center gap-2 border-b border-form-border', className)}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              'px-4 py-3 font-display uppercase tracking-widest text-xs font-semibold transition-all relative border-b-2 -mb-px',
              isActive
                ? 'border-form-black text-form-black'
                : 'border-transparent text-form-muted hover:text-form-black'
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
