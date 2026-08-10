'use client';

import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: FieldError;
  isNumericOnly?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      required,
      error,
      isNumericOnly,
      onInput,
      className = '',
      ...props
    },
    ref
  ) => {
    // 👈 Gunakan FormEvent<HTMLInputElement> yang kompatibel dengan React 19
    const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
      if (isNumericOnly) {
        e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
      }
      if (onInput) {
        (onInput as (e: React.FormEvent<HTMLInputElement>) => void)(e);
      }
    };

    return (
      <div className="space-y-1">
        <label className="block text-[11px] font-bold text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          ref={ref}
          onInput={handleInput}
          className={`w-full px-3 py-1.5 border rounded-lg text-xs transition-colors bg-white focus:outline-none focus:border-amber-500 ${
            error
              ? 'border-red-500 text-red-900 placeholder:text-red-300 focus:border-red-600 focus:ring-red-500/20'
              : 'border-slate-200 text-slate-900'
          } ${className}`}
          {...props}
        />
        {error && (
          <p className="text-[10px] text-red-600 font-semibold">
            {error.message}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
