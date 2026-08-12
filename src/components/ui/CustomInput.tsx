'use client';

import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  error?: FieldError | string; // 👈 Perbarui tipe di sini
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
    const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
      if (isNumericOnly) {
        e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
      }
      if (onInput) {
        (onInput as (e: React.FormEvent<HTMLInputElement>) => void)(e);
      }
    };

    // Ekstrak pesan error baik bertipe string murni maupun FieldError
    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="space-y-1 w-full">
        {label && (
          <label className="block text-[11px] font-bold text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <input
          ref={ref}
          onInput={handleInput}
          className={`w-full px-3 py-1.5 border rounded-lg text-xs transition-colors bg-white focus:outline-none focus:border-amber-500 ${
            errorMessage
              ? 'border-red-500 text-red-900 placeholder:text-red-300 focus:border-red-600 focus:ring-red-500/20'
              : 'border-slate-200 text-slate-900'
          } ${className}`}
          {...props}
        />
        {errorMessage && (
          <p className="text-[10px] text-red-600 font-semibold">
            {errorMessage}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
