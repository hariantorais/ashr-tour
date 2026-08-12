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
import { Calendar, Filter } from 'lucide-react';

interface ScheduleFilterHeaderProps {
  selectedYear: string;
  selectedMonth: string;
  selectedScheduleId: string;
  availableYears: string[];
  searchableScheduleOptions: SearchableOption[];
  allSchedulesCount: (monthCode: string) => number;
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
    ...MONTH_NAMES.map((name: string, idx: number) => {
      const monthCode = (idx + 1).toString().padStart(2, '0');
      const count = allSchedulesCount(monthCode);
      return {
        value: monthCode,
        label: count > 0 ? `${name} (${count})` : name,
      };
    }),
  ];

  const selectedMonthIndex = parseInt(selectedMonth, 10) - 1;
  const selectedMonthName = MONTH_NAMES[selectedMonthIndex] || 'Semua';

  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 p-5 rounded-2xl space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl shadow-2xs">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              Pilih Jadwal Keberangkatan
            </div>
            <div className="text-[11px] text-slate-500">
              Filter otomatis Tahun ({selectedYear}) & Bulan (
              {selectedMonthName}).
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableYears.length > 0 && (
            <div className="flex items-center gap-1 bg-white/90 p-1 rounded-xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 px-1.5 flex items-center gap-1">
                <Filter className="h-3 w-3" /> Thn:
              </span>
              <button
                type="button"
                onClick={() => onYearChange('all')}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  selectedYear === 'all'
                    ? 'bg-amber-500 text-slate-950 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua
              </button>
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => onYearChange(yr)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-amber-500 text-slate-950 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          )}

          {/* Select Bulan menggunakan standar shadcn/ui */}
          <div className="w-40">
            <Select
              value={selectedMonth}
              onValueChange={(val) => onMonthChange(val ?? 'all')}
            >
              <SelectTrigger className="h-8 text-xs bg-white">
                <SelectValue placeholder="Pilih Bulan" />
              </SelectTrigger>
              <SelectContent>
                {monthFilterOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="w-full">
        <SearchableSelect
          options={searchableScheduleOptions}
          value={selectedScheduleId}
          onChange={onScheduleChange}
          placeholder={
            searchableScheduleOptions.length === 0
              ? 'Tidak ada jadwal pada bulan & tahun ini...'
              : 'Ketik untuk mencari paket atau tanggal keberangkatan...'
          }
        />
      </div>
    </div>
  );
}
