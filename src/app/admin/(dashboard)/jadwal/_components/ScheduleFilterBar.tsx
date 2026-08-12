'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import { Calendar, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo } from 'react';

export type StatusFilterType = 'ALL' | 'AVAILABLE' | 'FULL' | 'COMPLETED';

interface ScheduleFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: StatusFilterType;
  onStatusFilterChange: (status: StatusFilterType) => void;
  selectedYear: string;
  onYearChange: (year: string) => void;
  availableYears?: string[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  baseSchedules?: ScheduleWithPackage[];
  totalCount: number;
}

export default function ScheduleFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedYear,
  onYearChange,
  availableYears = [],
  selectedMonth,
  onMonthChange,
  baseSchedules = [],
  totalCount,
}: ScheduleFilterBarProps) {
  const now = new Date();
  const currentYear = now.getFullYear().toString();
  const currentMonth = (now.getMonth() + 1).toString().padStart(2, '0');

  const getMonthName = (monthCode: string) => {
    if (monthCode === 'ALL') return 'Semua Bulan';
    const monthIndex = parseInt(monthCode, 10) - 1;
    return MONTH_NAMES[monthIndex] || 'Pilih Bulan';
  };

  // Hitung jumlah berdasarkan TANGGAL KEBERANGKATAN (departure_date)
  const counts = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    // Selesai jika tanggal keberangkatan < hari ini (sudah berangkat)
    const completed = baseSchedules.filter(
      (item) => item.departure_date && item.departure_date < todayStr
    ).length;

    // Tersedia jika sisa kuota > 0 DAN belum berangkat (departure_date >= hari ini)
    const available = baseSchedules.filter(
      (item) =>
        item.remaining_quota > 0 &&
        (!item.departure_date || item.departure_date >= todayStr)
    ).length;

    // Kuota Penuh jika sisa kuota <= 0 DAN belum berangkat (departure_date >= hari ini)
    const full = baseSchedules.filter(
      (item) =>
        item.remaining_quota <= 0 &&
        (!item.departure_date || item.departure_date >= todayStr)
    ).length;

    return {
      all: totalCount,
      available,
      full,
      completed,
    };
  }, [baseSchedules, totalCount]);

  const statusOptions: {
    label: string;
    value: StatusFilterType;
    count: number;
  }[] = [
    { label: 'Semua', value: 'ALL', count: counts.all },
    { label: 'Tersedia', value: 'AVAILABLE', count: counts.available },
    { label: 'Kuota Penuh', value: 'FULL', count: counts.full },
    { label: 'Selesai', value: 'COMPLETED', count: counts.completed },
  ];

  const handleResetFilter = () => {
    onSearchChange('');
    onStatusFilterChange('ALL');
    onYearChange(currentYear);
    onMonthChange(currentMonth);
  };

  return (
    <div className="flex flex-col gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      {/* Search & Select Periode */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="Cari nama paket keberangkatan..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-9.5 pl-9 text-xs focus-visible:ring-amber-500 bg-slate-50/50 border-slate-200"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-amber-500/10 border border-amber-500/25 rounded-xl">
          <span className="text-[11px] font-extrabold text-amber-900 px-2 flex items-center gap-1.5 shrink-0">
            <Calendar className="h-4 w-4 text-amber-600" />
            Periode:
          </span>

          <div className="w-32">
            <Select
              value={selectedYear}
              onValueChange={(val) => onYearChange(val ?? 'ALL')}
            >
              <SelectTrigger className="h-8.5 text-xs font-bold bg-white border-amber-300/80 text-amber-950 focus:ring-amber-500 shadow-2xs">
                <SelectValue>
                  {selectedYear === 'ALL'
                    ? 'Semua Tahun'
                    : `Tahun ${selectedYear}`}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="ALL" className="text-xs font-medium">
                  Semua Tahun
                </SelectItem>
                {availableYears?.map((yr) => (
                  <SelectItem key={yr} value={yr} className="text-xs font-bold">
                    Tahun {yr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-40">
            <Select
              value={selectedMonth}
              onValueChange={(val) => onMonthChange(val ?? 'ALL')}
            >
              <SelectTrigger className="h-8.5 text-xs font-bold bg-white border-amber-300/80 text-amber-950 focus:ring-amber-500 shadow-2xs">
                <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-amber-600" />
                <SelectValue>{getMonthName(selectedMonth)}</SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="ALL" className="text-xs font-medium">
                  Semua Bulan
                </SelectItem>
                {MONTH_NAMES.map((name: string, idx: number) => {
                  const monthCode = (idx + 1).toString().padStart(2, '0');
                  return (
                    <SelectItem
                      key={monthCode}
                      value={monthCode}
                      className="text-xs font-bold"
                    >
                      {name}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetFilter}
            className="h-8.5 px-2 text-xs text-amber-800 hover:text-amber-950 hover:bg-amber-500/20 rounded-lg"
            title="Reset ke Bulan & Tahun Ini"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Tabs Filter Status */}
      <div className="border-t border-slate-100 pt-2.5">
        <div className="inline-flex w-full p-1 bg-slate-100/80 rounded-xl sm:w-auto">
          <div className="grid w-full grid-cols-2 gap-1 sm:flex sm:w-auto">
            {statusOptions.map((opt) => {
              const isActive = statusFilter === opt.value;
              return (
                <Button
                  key={opt.value}
                  type="button"
                  variant={isActive ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => onStatusFilterChange(opt.value)}
                  className={`h-7.5 text-xs font-semibold px-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs hover:bg-white'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                  }`}
                >
                  {opt.label}
                  {opt.count > 0 && (
                    <span
                      className={`ml-1.5 px-1.5 py-0.2 text-[10px] font-bold rounded-md ${
                        isActive
                          ? 'bg-slate-100 text-slate-900'
                          : 'bg-slate-200/70 text-slate-600'
                      }`}
                    >
                      {opt.count}
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
