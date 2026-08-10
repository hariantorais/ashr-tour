'use client';

import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';

interface Option {
  label: string;
  value: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  required?: boolean;
  options: Option[];
  error?: FieldError;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, required, options, error, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1">
        <label className="block text-[11px] font-bold text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="relative">
          <select
            ref={ref}
            className={`w-full px-3 py-1.5 pr-8 border rounded-lg text-xs font-medium cursor-pointer transition-colors bg-white appearance-none focus:outline-none focus:border-amber-500 ${
              error
                ? 'border-red-500 text-red-900 focus:border-red-600 focus:ring-red-500/20'
                : 'border-slate-200 text-slate-900'
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
            </svg>
          </div>
        </div>
        {error && (
          <p className="text-[10px] text-red-600 font-semibold">
            {error.message}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
