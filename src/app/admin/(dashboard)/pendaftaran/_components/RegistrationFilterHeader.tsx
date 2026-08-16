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
  Filter,
  Hotel,
  Package,
  RotateCcw,
  Search,
} from 'lucide-react';

export interface RegistrationFilterState {
  search: string;
  status: string;
  roomType: string;
  year: string;
  month: string;
  packageName: string;
}

interface RegistrationFilterHeaderProps {
  filters: RegistrationFilterState;
  packageOptions?: string[]; // Array string judul paket dari DB
  availableYears?: string[];
  defaultYear: string;
  defaultMonth: string;
  onFilterChange: (newFilters: Partial<RegistrationFilterState>) => void;
  onResetFilter: () => void;
}

export default function RegistrationFilterHeader({
  filters,
  packageOptions = [],
  availableYears = [],
  defaultYear,
  defaultMonth,
  onFilterChange,
  onResetFilter,
}: RegistrationFilterHeaderProps) {
  const isFiltered =
    filters.search !== '' ||
    filters.status !== 'all' ||
    filters.roomType !== 'all' ||
    filters.packageName !== 'all' ||
    filters.year !== defaultYear ||
    filters.month !== defaultMonth;

  return (
    <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2.5">
      {/* Search Bar & Action Reset */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama jamaah, No. Pendaftaran..."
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
            title="Reset ke periode berjalan"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Control Filter Controls (Menggunakan Pola Base UI SelectValue Custom Render) */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-1 font-bold text-slate-700 mr-0.5 shrink-0">
          <Filter className="h-3.5 w-3.5 text-amber-500" />
          <span>Filter:</span>
        </div>

        {/* 1. Select Paket Umroh */}
        <div className="shrink-0">
          <Select
            value={filters.packageName}
            onValueChange={(val: string | null) => {
              onFilterChange({ packageName: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <Package className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Semua Paket">
                {filters.packageName === 'all'
                  ? 'Semua Paket'
                  : filters.packageName}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                Semua Paket
              </SelectItem>
              {packageOptions.map((title) => (
                <SelectItem
                  key={title}
                  value={title}
                  className="text-xs font-medium"
                >
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 2. Select Tahun Keberangkatan */}
        <div className="shrink-0">
          <Select
            value={filters.year}
            onValueChange={(val: string | null) => {
              onFilterChange({ year: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Tahun">
                {filters.year === 'all' ? 'Semua Tahun' : filters.year}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                Semua Tahun
              </SelectItem>
              {availableYears.map((yr) => (
                <SelectItem key={yr} value={yr} className="text-xs font-medium">
                  {yr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 3. Select Bulan Keberangkatan */}
        <div className="shrink-0">
          <Select
            value={filters.month}
            onValueChange={(val: string | null) => {
              onFilterChange({ month: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <SelectValue placeholder="Bulan">
                {filters.month === 'all'
                  ? 'Semua Bulan'
                  : MONTH_NAMES[parseInt(filters.month, 10) - 1] ||
                    filters.month}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                Semua Bulan
              </SelectItem>
              {MONTH_NAMES.map((name, index) => {
                const code = String(index + 1).padStart(2, '0');
                return (
                  <SelectItem
                    key={code}
                    value={code}
                    className="text-xs font-medium"
                  >
                    {name}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* 4. Select Status Pendaftaran */}
        <div className="shrink-0">
          <Select
            value={filters.status}
            onValueChange={(val: string | null) => {
              onFilterChange({ status: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <SelectValue placeholder="Status">
                {filters.status === 'pending'
                  ? 'Menunggu'
                  : filters.status === 'approved'
                    ? 'Disetujui'
                    : filters.status === 'rejected'
                      ? 'Ditolak'
                      : filters.status === 'cancelled'
                        ? 'Dibatalkan'
                        : 'Semua Status'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                Semua Status
              </SelectItem>
              <SelectItem
                value="pending"
                className="text-xs font-medium text-amber-700"
              >
                Menunggu
              </SelectItem>
              <SelectItem
                value="approved"
                className="text-xs font-medium text-emerald-700"
              >
                Disetujui
              </SelectItem>
              <SelectItem
                value="rejected"
                className="text-xs font-medium text-rose-700"
              >
                Ditolak
              </SelectItem>
              <SelectItem
                value="cancelled"
                className="text-xs font-medium text-slate-600"
              >
                Dibatalkan
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 5. Select Tipe Kamar */}
        <div className="shrink-0">
          <Select
            value={filters.roomType}
            onValueChange={(val: string | null) => {
              onFilterChange({ roomType: val || 'all' });
            }}
          >
            <SelectTrigger className="h-8 px-2.5 text-xs bg-slate-50 border-slate-200 font-semibold text-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 gap-1.5 w-auto">
              <Hotel className="h-3 w-3 text-slate-400 shrink-0" />
              <SelectValue placeholder="Tipe Kamar">
                {filters.roomType === 'all'
                  ? 'Pilih Tipe Kamar'
                  : `Kamar ${filters.roomType}`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-medium">
                Semua Tipe Kamar
              </SelectItem>
              <SelectItem value="quad" className="text-xs font-medium">
                Quad
              </SelectItem>
              <SelectItem value="triple" className="text-xs font-medium">
                Triple
              </SelectItem>
              <SelectItem value="double" className="text-xs font-medium">
                Double
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
