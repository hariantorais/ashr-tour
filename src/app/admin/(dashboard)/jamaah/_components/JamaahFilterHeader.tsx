'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import {
  Calendar,
  FileCheck,
  Filter,
  Package,
  RotateCcw,
  Search,
  User,
} from 'lucide-react';

export interface FilterState {
  year: string;
  month: string;
  scheduleId: string;
  search: string;
  gender: string;
  documentStatus: string;
}

export interface ScheduleOptionItem {
  id: string;
  packageTitle: string;
  departureDate: string;
  jamaahCount?: number;
}

interface JamaahFilterHeaderProps {
  filters: FilterState;
  availableYears: readonly string[];
  allSchedules: readonly ScheduleOptionItem[];
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilter: () => void;
}

export default function JamaahFilterHeader({
  filters,
  availableYears,
  allSchedules,
  onFilterChange,
  onResetFilter,
}: JamaahFilterHeaderProps) {
  // Filter opsi paket berdasarkan Tahun & Bulan terpilih
  const filteredScheduleOptions: ScheduleOptionItem[] = allSchedules.filter(
    (item: ScheduleOptionItem) => {
      const depDate = new Date(item.departureDate);
      const itemYear = depDate.getFullYear().toString();
      const itemMonthName = MONTH_NAMES[depDate.getMonth()];

      return itemYear === filters.year && itemMonthName === filters.month;
    }
  );

  // Hitung jumlah paket per bulan
  const getPackageCountForMonth = (monthName: string): number => {
    return allSchedules.filter((item: ScheduleOptionItem) => {
      const depDate = new Date(item.departureDate);
      const itemYear = depDate.getFullYear().toString();
      const itemMonthName = MONTH_NAMES[depDate.getMonth()];

      return itemYear === filters.year && itemMonthName === monthName;
    }).length;
  };

  // Cari objek paket yang sedang dipilih
  const selectedPackage: ScheduleOptionItem | undefined = allSchedules.find(
    (s: ScheduleOptionItem) => s.id === filters.scheduleId
  );

  const isFiltered: boolean =
    filters.search !== '' ||
    filters.scheduleId !== 'all' ||
    filters.gender !== 'all' ||
    filters.documentStatus !== 'all';

  return (
    <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2.5">
      {/* 1. Baris Utama: Search Bar & Reset */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama jamaah, NIK, No. Paspor..."
            value={filters.search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onFilterChange({ search: e.target.value })
            }
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all font-medium"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isFiltered && (
            <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-md">
              Filter Aktif
            </span>
          )}
          <button
            type="button"
            onClick={onResetFilter}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 px-2 py-1.5 rounded-lg transition-all cursor-pointer"
            title="Reset semua filter"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* 2. Baris Kontrol Filter Rapat (gap-1.5 & w-auto) */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-1 font-bold text-slate-700 mr-0.5 shrink-0">
          <Filter className="h-3.5 w-3.5 text-amber-500" />
          <span>Filter:</span>
        </div>

        {/* 1. Select Tahun */}
        <div className="shrink-0">
          <Select
            value={filters.year}
            onValueChange={(val: string | null) => {
              if (val) onFilterChange({ year: val, scheduleId: 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Tahun" />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map((yr: string) => (
                <SelectItem key={yr} value={yr} className="text-xs font-medium">
                  Tahun {yr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 2. Select Bulan */}
        <div className="shrink-0">
          <Select
            value={filters.month}
            onValueChange={(val: string | null) => {
              if (val) onFilterChange({ month: val, scheduleId: 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Bulan" />
            </SelectTrigger>
            <SelectContent>
              {MONTH_NAMES.map((name: string) => {
                const count: number = getPackageCountForMonth(name);
                return (
                  <SelectItem
                    key={name}
                    value={name}
                    className="text-xs font-medium"
                  >
                    {name} {count > 0 ? `(${count})` : ''}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* 3. Select Paket */}
        <div className="shrink-0 max-w-[220px]">
          <Select
            value={filters.scheduleId}
            onValueChange={(val: string | null) => {
              onFilterChange({ scheduleId: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto truncate">
              <Package className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Semua Paket">
                {filters.scheduleId === 'all' || !selectedPackage
                  ? 'Semua Paket'
                  : selectedPackage.packageTitle}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value="all"
                className="text-xs font-bold text-amber-700"
              >
                Semua Paket
              </SelectItem>
              {filteredScheduleOptions.map((pkg: ScheduleOptionItem) => {
                const jamaahText: string =
                  pkg.jamaahCount !== undefined && pkg.jamaahCount >= 0
                    ? ` (${pkg.jamaahCount} Jamaah)`
                    : '';
                const fullItemText: string = `${pkg.packageTitle}${jamaahText}`;

                return (
                  <SelectItem
                    key={pkg.id}
                    value={pkg.id}
                    className="text-xs font-medium"
                  >
                    {fullItemText}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* 4. Select Gender */}
        <div className="shrink-0">
          <Select
            value={filters.gender}
            onValueChange={(val: string | null) => {
              onFilterChange({ gender: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <User className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Gender">
                {filters.gender === 'L'
                  ? 'Laki-laki'
                  : filters.gender === 'P'
                    ? 'Perempuan'
                    : 'Semua Gender'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                Semua Gender
              </SelectItem>
              <SelectItem value="L" className="text-xs font-medium">
                Laki-laki
              </SelectItem>
              <SelectItem value="P" className="text-xs font-medium">
                Perempuan
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 5. Select Kelengkapan Dokumen */}
        <div className="shrink-0">
          <Select
            value={filters.documentStatus}
            onValueChange={(val: string | null) => {
              onFilterChange({ documentStatus: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <FileCheck className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Dokumen">
                {filters.documentStatus === 'complete'
                  ? 'Dokumen Lengkap'
                  : filters.documentStatus === 'incomplete'
                    ? 'Dokumen Belum Lengkap'
                    : '-Semua Status Dokumen-'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                -Semua Status Dokumen-
              </SelectItem>
              <SelectItem
                value="complete"
                className="text-xs font-medium text-emerald-700"
              >
                Lengkap
              </SelectItem>
              <SelectItem
                value="incomplete"
                className="text-xs font-medium text-rose-700"
              >
                Belum Lengkap
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
