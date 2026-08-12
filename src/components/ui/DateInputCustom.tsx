'use client';

import {
  convertDDMMYYYYToISO,
  convertISOToDDMMYYYY,
  formatDDMMYYYYMask,
} from '@/utils/date-mask';
import { Calendar } from 'lucide-react';
import { useRef, useState } from 'react';

interface DateInputCustomProps {
  label?: string;
  value: string; // ISO format "YYYY-MM-DD"
  onChange: (isoValue: string) => void;
  error?: string;
  required?: boolean;
}

export function DateInputCustom({
  label,
  value,
  onChange,
  error,
  required,
}: DateInputCustomProps) {
  const hiddenDateInputRef = useRef<HTMLInputElement>(null);

  // Derived State (tanpa useEffect / tanpa cascading render warning)
  const [displayValue, setDisplayValue] = useState(() =>
    convertISOToDDMMYYYY(value)
  );
  const [prevValue, setPrevValue] = useState(value);

  // Jika nilai value dari parent berubah (misal saat Edit Mode / Reset Form), update displayValue saat render
  if (value !== prevValue) {
    setPrevValue(value);
    setDisplayValue(convertISOToDDMMYYYY(value));
  }

  // 1. Handler saat pengguna MENGETIK angka manual (dd/mm/yyyy)
  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatDDMMYYYYMask(rawValue);
    setDisplayValue(formatted);

    if (formatted.length === 10) {
      const iso = convertDDMMYYYYToISO(formatted);
      if (iso) onChange(iso);
    } else if (formatted === '') {
      onChange('');
    }
  };

  // 2. Handler saat pengguna MEMILIH TANGGAL lewat Kalender Picker
  const handleCalendarPickerChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const isoVal = e.target.value; // YYYY-MM-DD
    if (isoVal) {
      setDisplayValue(convertISOToDDMMYYYY(isoVal));
      onChange(isoVal);
    }
  };

  // Trigger pembuka kalender saat ikon/tombol kalender diklik
  const handleOpenCalendar = () => {
    const inputEl = hiddenDateInputRef.current;
    if (!inputEl) return;

    if (typeof inputEl.showPicker === 'function') {
      inputEl.showPicker();
    } else {
      inputEl.focus();
    }
  };

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-[11px] font-bold text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {/* Input Teks Manual (dd/mm/yyyy) */}
        <input
          type="text"
          inputMode="numeric"
          placeholder="dd/mm/yyyy"
          maxLength={10}
          value={displayValue}
          onChange={handleTextChange}
          className={`w-full px-3 py-2 bg-white border ${
            error ? 'border-rose-500' : 'border-slate-200'
          } rounded-xl text-xs text-slate-900 font-medium placeholder:text-slate-400 focus:outline-hidden focus:border-amber-500 transition-colors pr-10`}
        />

        {/* Tombol Ikon Kalender untuk Klik Picker */}
        <button
          type="button"
          onClick={handleOpenCalendar}
          className="absolute right-2 p-1 text-slate-400 hover:text-amber-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
          title="Pilih Tanggal dari Kalender"
        >
          <Calendar className="h-4 w-4" />
        </button>

        {/* Input Date Tersembunyi khusus untuk Native Picker */}
        <input
          ref={hiddenDateInputRef}
          type="date"
          value={value}
          onChange={handleCalendarPickerChange}
          className="sr-only"
        />
      </div>

      {error && (
        <p className="text-[10px] text-rose-500 font-medium">{error}</p>
      )}
    </div>
  );
}
