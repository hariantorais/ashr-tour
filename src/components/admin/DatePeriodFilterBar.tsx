'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import { Calendar, Info, Loader2, SlidersHorizontal } from 'lucide-react';
import { useMemo } from 'react';

// Interface Generik untuk merender item dropdown utama
export interface FilterOptionItem {
  id: string | number;
  date: string; // Tanggal ISO/String untuk kalkulasi count per bulan
  title: string; // Label utama yang tampil
  subtitle?: string; // Teks tambahan (misal: "9 Hari", "Rp 30.000.000")
}

interface DatePeriodFilterBarProps<T extends FilterOptionItem> {
  items: T[];
  isLoading?: boolean;
  selectedYear: string;
  onYearChange: (year: string) => void;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  availableYears: string[];
  filteredItems: T[];
  selectedItemId: string;
  onItemChange: (id: string | null) => void;
  activeItem?: T | null;

  // Custom Labels (Opsional)
  itemLabel?: string; // Contoh: "Paket", "Jadwal", "Pemesanan"
  placeholder?: string;
  showInfoBox?: boolean;
}

export default function DatePeriodFilterBar<T extends FilterOptionItem>({
  items,
  isLoading = false,
  selectedYear,
  onYearChange,
  selectedMonth,
  onMonthChange,
  availableYears,
  filteredItems,
  selectedItemId,
  onItemChange,
  activeItem,
  itemLabel = 'Paket',
  placeholder = '-- Pilih Option --',
  showInfoBox = true,
}: DatePeriodFilterBarProps<T>) {
  const getMonthName = (monthCode: string) => {
    const monthIndex = parseInt(monthCode, 10) - 1;
    return MONTH_NAMES[monthIndex] || 'Bulan';
  };

  // Hitung jumlah item per bulan untuk tahun terpilih
  const monthCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    items.forEach((item) => {
      if (!item.date) return;
      const dateObj = new Date(item.date);
      const itemYear = dateObj.getFullYear().toString();
      const itemMonth = (dateObj.getMonth() + 1).toString().padStart(2, '0');

      if (itemYear === selectedYear) {
        counts[itemMonth] = (counts[itemMonth] || 0) + 1;
      }
    });

    return counts;
  }, [items, selectedYear]);

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      {/* Filter Tahun & Bulan */}
      <div className="flex flex-wrap items-center gap-2 p-2 bg-amber-500/10 border border-amber-500/25 rounded-xl">
        <span className="text-[11px] font-extrabold text-amber-900 px-2 flex items-center gap-1.5 shrink-0">
          <Calendar className="h-4 w-4 text-amber-600" />
          Periode Filter:
        </span>

        {/* Select Tahun */}
        <div className="w-36">
          <Select
            value={selectedYear}
            onValueChange={(val: string | null) => onYearChange(val ?? '')}
          >
            <SelectTrigger className="h-9 text-xs font-bold bg-white border-amber-300/80 text-amber-950 focus:ring-amber-500">
              <SelectValue>{`Tahun ${selectedYear}`}</SelectValue>
            </SelectTrigger>
            <SelectContent align="start">
              {availableYears.map((yr: string) => (
                <SelectItem key={yr} value={yr} className="text-xs font-bold">
                  Tahun {yr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Select Bulan */}
        <div className="w-48">
          <Select
            value={selectedMonth}
            onValueChange={(val: string | null) => onMonthChange(val ?? '')}
          >
            <SelectTrigger className="h-9 text-xs font-bold bg-white border-amber-300/80 text-amber-950 focus:ring-amber-500">
              <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-amber-600" />
              <SelectValue>
                {getMonthName(selectedMonth)}
                {filteredItems.length > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.2 text-[10px] font-bold rounded-md bg-amber-100 text-amber-900 border border-amber-300/60">
                    {filteredItems.length} {itemLabel}
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="start">
              {MONTH_NAMES.map((name: string, idx: number) => {
                const monthCode = (idx + 1).toString().padStart(2, '0');
                const count = monthCounts[monthCode] || 0;

                return (
                  <SelectItem
                    key={monthCode}
                    value={monthCode}
                    className="text-xs font-bold flex items-center justify-between"
                  >
                    <span>{name}</span>
                    {count > 0 && (
                      <span className="ml-2 px-1.5 py-0.2 text-[10px] font-bold rounded-md bg-slate-100 text-slate-700">
                        {count}
                      </span>
                    )}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Select Item Terkait */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700">
          Pilih {itemLabel} Terkait ({filteredItems.length} {itemLabel})
        </label>

        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat data{' '}
            {itemLabel.toLowerCase()}...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 font-medium">
            Tidak ada {itemLabel.toLowerCase()} pada{' '}
            {getMonthName(selectedMonth)} {selectedYear}.
          </div>
        ) : (
          <Select
            value={selectedItemId || ''}
            onValueChange={(val: string | null) => onItemChange(val)}
          >
            <SelectTrigger className="w-full text-xs font-bold h-10">
              <SelectValue placeholder={placeholder}>
                {activeItem
                  ? `${activeItem.title} ${
                      activeItem.subtitle ? `(${activeItem.subtitle})` : ''
                    }`
                  : placeholder}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {filteredItems.map((item: T) => (
                <SelectItem
                  key={String(item.id)}
                  value={String(item.id)}
                  className="text-xs font-medium"
                >
                  {item.title} {item.subtitle ? `(${item.subtitle})` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {showInfoBox && activeItem && (
        <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl text-xs text-slate-600 flex items-center gap-2">
          <Info className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            {itemLabel} Terpilih: <strong>{activeItem.title}</strong>{' '}
            {activeItem.subtitle && `• ${activeItem.subtitle}`}
          </span>
        </div>
      )}
    </div>
  );
}
