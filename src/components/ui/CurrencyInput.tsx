'use client';

import { formatRupiahInput, parseRupiahToNumber } from '@/utils/format';
import * as React from 'react';

interface CurrencyInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  value?: number | null; // 👈 Disesuaikan agar bisa menerima opsional/null
  onChange: (value: number) => void;
  label?: string;
  error?: string;
}

export const CurrencyInput = React.forwardRef<
  HTMLInputElement,
  CurrencyInputProps
>(({ value, onChange, label, error, className = '', ...props }, ref) => {
  const [displayValue, setDisplayValue] = React.useState<string>(
    formatRupiahInput(value || 0)
  );

  React.useEffect(() => {
    setDisplayValue(formatRupiahInput(value || 0));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawInput = e.target.value;
    // Konversi ke number murni
    const numericValue = parseRupiahToNumber(rawInput);

    // Update format tampilan UI
    setDisplayValue(formatRupiahInput(numericValue));

    // Kirim ALWAYS NUMBER ke parent form
    onChange(isNaN(numericValue) ? 0 : numericValue);
  };

  return (
    <div className="w-full space-y-1">
      {label && <label className="label-field">{label}</label>}
      <div className="relative flex items-center">
        <span className="absolute left-3.5 font-bold text-xs text-slate-400 select-none pointer-events-none">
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
          className={`w-full h-11 pl-10 pr-3 py-0 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder-slate-300 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all bg-white ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
              : ''
          } ${className}`}
        />
      </div>
      {error && (
        <p className="text-[10px] text-red-500 font-semibold">{error}</p>
      )}
    </div>
  );
});

CurrencyInput.displayName = 'CurrencyInput';
