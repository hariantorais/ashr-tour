'use client';

import { formatRupiahInput, parseRupiahToNumber } from '@/utils/format';
import * as React from 'react';
import type { FieldError } from 'react-hook-form';

interface CurrencyInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  value?: number | null;
  onChange: (value: number) => void;
  label?: string;
  required?: boolean;
  error?: FieldError | string;
}

export const CurrencyInput = React.forwardRef<
  HTMLInputElement,
  CurrencyInputProps
>(
  (
    { value, onChange, label, required, error, className = '', ...props },
    ref
  ) => {
    const [displayValue, setDisplayValue] = React.useState<string>(
      formatRupiahInput(value || 0)
    );

    React.useEffect(() => {
      setDisplayValue(formatRupiahInput(value || 0));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawInput = e.target.value;
      const numericValue = parseRupiahToNumber(rawInput);

      setDisplayValue(formatRupiahInput(numericValue));
      onChange(isNaN(numericValue) ? 0 : numericValue);
    };

    const errorMessage = typeof error === 'string' ? error : error?.message;

    return (
      <div className="space-y-1 w-full">
        {label && (
          <label className="block text-[11px] font-bold text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          <span className="absolute left-3 font-bold text-xs text-slate-400 select-none pointer-events-none">
            Rp
          </span>
          <input
            {...props}
            ref={ref}
            type="text"
            inputMode="numeric"
            value={displayValue}
            onChange={handleChange}
            placeholder="0"
            className={`w-full pl-9 pr-3 py-1.5 border rounded-lg text-xs transition-colors bg-white focus:outline-none focus:border-amber-500 ${
              errorMessage
                ? 'border-red-500 text-red-900 placeholder:text-red-300 focus:border-red-600 focus:ring-red-500/20'
                : 'border-slate-200 text-slate-900'
            } ${className}`}
          />
        </div>
        {errorMessage && (
          <p className="text-[10px] text-red-600 font-semibold">
            {errorMessage}
          </p>
        )}
      </div>
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';
