'use client';

import {
  SearchableSelect,
  type SearchableOption,
} from '@/components/ui/SearchableSelect';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import { Calendar } from 'lucide-react';

interface ScheduleFilterHeaderProps {
  selectedYear: string;
  selectedMonth: string;
  selectedScheduleId: string;
  availableYears: string[];
  searchableScheduleOptions: SearchableOption[];
  allSchedulesCount: (monthName: string) => number;
  onYearChange: (year: string) => void;
  onMonthChange: (month: string) => void;
  onScheduleChange: (scheduleId: string) => void;
}

export default function ScheduleFilterHeader({
  selectedYear,
  selectedMonth,
  selectedScheduleId,
  availableYears,
  searchableScheduleOptions,
  allSchedulesCount,
  onYearChange,
  onMonthChange,
  onScheduleChange,
}: ScheduleFilterHeaderProps) {
  const monthFilterOptions = [
    { value: 'all', label: 'Semua Bulan' },
    ...MONTH_NAMES.map((name: string) => {
      const count = allSchedulesCount(name);
      return {
        value: name,
        label: count > 0 ? `${name} (${count} paket)` : name,
      };
    }),
  ];

  const yearFilterOptions = [
    { value: 'all', label: 'Semua Tahun' },
    ...availableYears.map((yr) => ({
      value: yr,
      label: yr,
    })),
  ];

  const handleYearSelect = (year: string | null) => {
    onScheduleChange('');
    onYearChange(year || 'all');
  };

  const handleMonthSelect = (month: string | null) => {
    onScheduleChange('');
    onMonthChange(month || 'all');
  };

  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 p-4 rounded-2xl space-y-3">
      {/* BARIS ATAS: Header Title (Kiri) & Control Group Menyatu (Kanan) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Info Header Kiri */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-500 text-slate-950 rounded-xl shadow-2xs shrink-0">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900 leading-tight">
              Pilih Jadwal Keberangkatan
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              Filter Active:{' '}
              <span className="text-slate-900 font-bold">
                {selectedYear === 'all' ? 'Semua Tahun' : selectedYear}
              </span>{' '}
              •{' '}
              <span className="text-slate-900 font-bold">
                {selectedMonth === 'all' ? 'Semua Bulan' : selectedMonth}
              </span>
            </div>
          </div>
        </div>

        {/* Control Group Menyatu (Compact & Tanpa Celah Renggang) */}
        <div className="inline-flex items-center bg-white p-1 rounded-xl border border-slate-200/90 shadow-2xs shrink-0 self-start sm:self-auto">
          {/* Select Tahun */}
          <div className="w-24 border-r border-slate-100">
            <Select value={selectedYear} onValueChange={handleYearSelect}>
              <SelectTrigger className="h-7 text-xs bg-transparent border-0 font-bold text-slate-800 shadow-none focus:ring-0 rounded-lg px-2">
                <SelectValue placeholder="Tahun" />
              </SelectTrigger>
              <SelectContent>
                {yearFilterOptions.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs font-medium"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Select Bulan */}
          <div className="w-36">
            <Select value={selectedMonth} onValueChange={handleMonthSelect}>
              <SelectTrigger className="h-7 text-xs bg-transparent border-0 font-bold text-slate-800 shadow-none focus:ring-0 rounded-lg px-2">
                <SelectValue placeholder="Bulan" />
              </SelectTrigger>
              <SelectContent>
                {monthFilterOptions.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs font-medium"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* BARIS BAWAH: SearchableSelect Utama Paket */}
      <div className="w-full">
        <SearchableSelect
          options={searchableScheduleOptions}
          value={selectedScheduleId}
          onChange={onScheduleChange}
          placeholder={
            searchableScheduleOptions.length === 0
              ? 'Tidak ada jadwal pada periode terpilih...'
              : 'Ketik untuk mencari paket atau tanggal keberangkatan...'
          }
        />
      </div>
    </div>
  );
}
