import React from 'react';

export const FormField = ({ label, error, helperText, children, className }) => {
  return (
    <div className={`space-y-1.5 ${className || ''}`}>
      {label && (
        <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 font-semibold">
          {label}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-rose-500 font-sans">{error}</p>}
      {helperText && !error && <p className="text-xs text-gray-400 font-sans">{helperText}</p>}
    </div>
  );
};
