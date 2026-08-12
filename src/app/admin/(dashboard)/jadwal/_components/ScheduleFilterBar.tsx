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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

  const counts = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    const completed = baseSchedules.filter(
      (item) => item.departure_date && item.departure_date < todayStr
    ).length;

    const available = baseSchedules.filter(
      (item) =>
        item.remaining_quota > 0 &&
        (!item.departure_date || item.departure_date >= todayStr)
    ).length;

    const full = baseSchedules.filter(
      (item) =>
        item.remaining_quota <= 0 &&
        (!item.departure_date || item.departure_date >= todayStr)
    ).length;

    return { all: totalCount, available, full, completed };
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
            className="h-9.5 border-slate-200 bg-slate-50/50 pl-9 text-xs focus-visible:ring-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-1.5">
          <span className="flex shrink-0 items-center gap-1.5 px-2 text-[11px] font-extrabold text-amber-900">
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
            className="h-8.5 rounded-lg px-2 text-xs text-amber-800 hover:bg-amber-500/20 hover:text-amber-950"
            title="Reset ke Bulan & Tahun Ini"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Tabs Filter Status via Shadcn Tabs */}
      <div className="border-t border-slate-100 pt-2.5">
        <Tabs
          value={statusFilter}
          onValueChange={(val) => onStatusFilterChange(val as StatusFilterType)}
          className="w-full sm:w-auto"
        >
          <TabsList className="flex h-auto w-full flex-wrap gap-1 rounded-xl bg-slate-100/80 p-1 sm:w-auto">
            {statusOptions.map((opt) => (
              <TabsTrigger
                key={opt.value}
                value={opt.value}
                className="h-7.5 rounded-lg px-3 text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
              >
                {opt.label}
                {opt.count > 0 && (
                  <span className="ml-1.5 rounded-md bg-slate-200/70 px-1.5 py-0.2 text-[10px] font-bold text-slate-700">
                    {opt.count}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}
