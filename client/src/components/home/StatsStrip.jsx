import React from 'react';
import { Percent, RotateCcw, Globe, ShieldCheck } from 'lucide-react';

export const StatsStrip = ({ stats = [] }) => {
  const defaultStats = [
    {
      title: '5% PREPAID OFF',
      subtitle: 'Instant discount on all prepaid orders',
      icon: Percent,
    },
    {
      title: '7-DAY RETURNS',
      subtitle: 'Hassle-free doorstep pickup & size exchanges',
      icon: RotateCcw,
    },
    {
      title: 'WORLDWIDE SHIPPING',
      subtitle: 'Express international shipping with tracking',
      icon: Globe,
    },
    {
      title: '100% SECURE',
      subtitle: 'PCI-DSS encrypted checkout',
      icon: ShieldCheck,
    },
  ];

  const displayStats = stats.length > 0 ? stats : defaultStats;
  const icons = [Percent, RotateCcw, Globe, ShieldCheck];

  return (
    <div className="bg-form-bone border-y border-form-border/60 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {displayStats.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded bg-white border border-form-border/60 flex items-center justify-center text-form-copper shrink-0 shadow-subtle">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <h4 className="font-display uppercase tracking-wider text-[10px] sm:text-xs font-bold text-form-black">
                    {item.title}
                  </h4>
                  <p className="text-[10px] sm:text-xs text-form-muted leading-relaxed font-sans">
                    {item.subtitle || item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
