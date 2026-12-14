import React from 'react';

export const RichTextEditor = ({ value, onChange, label, placeholder }) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 font-semibold">
          {label}
        </label>
      )}
      <textarea
        rows={8}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Write content or formatted HTML/markdown...'}
        className="w-full p-4 bg-[#101217] border border-[#262a38] rounded-xl text-xs font-mono text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-form-copper transition-colors leading-relaxed"
      />
    </div>
  );
};
