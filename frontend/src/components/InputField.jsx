import React from 'react';

const InputField = ({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  rows,
  isTextArea = false,
  className = '',
  disabled = false
}) => {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
      )}

      {isTextArea ? (
        <textarea
          id={id}
          rows={rows || 6}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full px-4 py-3 bg-slate-900/80 border ${
            error ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-800 focus:border-brand-500 focus:ring-brand-500/30'
          } rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-200 resize-y disabled:opacity-50 ${className}`}
        />
      ) : (
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full px-4 py-3 bg-slate-900/80 border ${
            error ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-800 focus:border-brand-500 focus:ring-brand-500/30'
          } rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 ${className}`}
        />
      )}

      {error && (
        <p className="text-xs text-rose-400 font-medium mt-1 flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};

export default InputField;
