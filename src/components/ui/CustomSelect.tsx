'use client';

import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  required?: boolean;
  error?: FieldError | string; // 👈 Diperbarui agar mendukung string & FieldError
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, required, error, className = '', ...props }, ref) => {
    // Ekstrak pesan error baik bertipe string murni maupun FieldError
    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="space-y-1 w-full">
        {label && (
          <label className="block text-[11px] font-bold text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <select
          ref={ref}
          className={`w-full px-3 py-1.5 border rounded-lg text-xs transition-colors bg-white focus:outline-none focus:border-amber-500 ${
            errorMessage
              ? 'border-red-500 text-red-900 focus:border-red-600 focus:ring-red-500/20'
              : 'border-slate-200 text-slate-900'
          } ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errorMessage && (
          <p className="text-[10px] text-red-600 font-semibold">
            {errorMessage}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
