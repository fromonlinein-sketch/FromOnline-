import React from 'react';

export const StatCard = ({ title, value, change, icon: Icon, description }) => {
  return (
    <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl flex items-start justify-between shadow-subtle">
      <div className="space-y-2">
        <span className="font-mono text-xs uppercase tracking-wider text-gray-400">
          {title}
        </span>
        <h3 className="font-display font-extrabold text-2xl text-white">
          {value}
        </h3>
        {description && (
          <p className="text-xs text-gray-400 font-sans">{description}</p>
        )}
        {change !== undefined && (
          <span className="inline-block text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
            {change}
          </span>
        )}
      </div>
      {Icon && (
        <div className="w-12 h-12 rounded-lg bg-[#202432] border border-[#2d3243] flex items-center justify-center text-form-copper shrink-0">
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};
