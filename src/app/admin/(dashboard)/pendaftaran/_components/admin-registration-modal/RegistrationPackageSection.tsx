'use client';

import { Button } from '@/components/ui/button';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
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
  ChevronDown,
  ChevronUp,
  Filter,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import { ControllerRenderProps, UseFormReturn } from 'react-hook-form';
import { RegistrationFormInput } from '../../_lib/registration.schema';
import { ScheduleOption } from './useAdminRegistrationModal';

interface RegistrationPackageSectionProps {
  // ✅ STRICT TYPE: Menggunakan RegistrationFormInput dari Zod (Tanpa 'any')
  form: UseFormReturn<RegistrationFormInput>;
  showFilter: boolean;
  setShowFilter: React.Dispatch<React.SetStateAction<boolean>>;
  filterYear: string;
  setFilterYear: (val: string) => void;
  filterMonth: string;
  setFilterMonth: (val: string) => void;
  availableYears: string[];
  getMonthName: (monthCode: string) => string;
  loadingSchedules: boolean;
  filteredSchedules: ScheduleOption[];
  selectedSchedule?: ScheduleOption;
  calculatedTotalPrice: number;
  memberCount: number;
}

export default function RegistrationPackageSection({
  form,
  showFilter,
  setShowFilter,
  filterYear,
  setFilterYear,
  filterMonth,
  setFilterMonth,
  availableYears,
  getMonthName,
  loadingSchedules,
  filteredSchedules,
  selectedSchedule,
  calculatedTotalPrice,
  memberCount,
}: RegistrationPackageSectionProps) {
  const getRemainingQuota = (quota?: number | null, booked?: number | null) => {
    if (quota === undefined || quota === null) return null;
    return Math.max(0, quota - (booked || 0));
  };

  return (
    <div className="p-3.5 bg-amber-50/40 border border-amber-200/60 rounded-xl space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-amber-600" /> Pilih Paket
          Keberangkatan
        </label>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowFilter((prev) => !prev)}
          className="h-6 text-[11px] font-bold text-amber-700 hover:text-amber-800 hover:bg-amber-100/60 px-2 cursor-pointer gap-1"
        >
          <Filter className="h-3 w-3" />
          {showFilter ? 'Sembunyikan Filter' : 'Filter'}
          {showFilter ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {showFilter && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5 animate-in fade-in duration-200">
          <div className="space-y-1">
            <FormLabel className="text-[11px] font-bold text-slate-700">
              Tahun
            </FormLabel>
            <Select
              value={filterYear}
              onValueChange={(val) => {
                if (val) {
                  setFilterYear(val);
                  form.setValue('schedule_id', '');
                }
              }}
            >
              <SelectTrigger className="w-full text-xs font-semibold bg-white border-slate-200 h-8.5">
                <SelectValue>{`Tahun ${filterYear}`}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableYears.map((yr) => (
                  <SelectItem key={yr} value={yr} className="text-xs font-bold">
                    Tahun {yr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <FormLabel className="text-[11px] font-bold text-slate-700">
              Bulan
            </FormLabel>
            <Select
              value={filterMonth}
              onValueChange={(val) => {
                if (val) {
                  setFilterMonth(val);
                  form.setValue('schedule_id', '');
                }
              }}
            >
              <SelectTrigger className="w-full text-xs font-semibold bg-white border-slate-200 h-8.5">
                <SlidersHorizontal className="mr-1.5 h-3 w-3 text-amber-600 shrink-0" />
                <SelectValue>{getMonthName(filterMonth)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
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
        </div>
      )}

      {loadingSchedules ? (
        <div className="text-xs text-slate-400 flex items-center gap-2 py-1">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Memuat daftar
          jadwal...
        </div>
      ) : filteredSchedules.length === 0 ? (
        <div className="p-2.5 bg-amber-100/60 border border-amber-200/80 rounded-lg text-xs text-amber-900 font-medium flex justify-between items-center">
          <span>
            Tidak ada keberangkatan paket aktif pada {getMonthName(filterMonth)}{' '}
            {filterYear}.
          </span>
          {!showFilter && (
            <Button
              type="button"
              variant="link"
              onClick={() => setShowFilter(true)}
              className="h-auto p-0 text-amber-800 font-bold text-xs underline"
            >
              Ubah Filter
            </Button>
          )}
        </div>
      ) : (
        <FormField
          control={form.control}
          name="schedule_id"
          render={({
            field,
          }: {
            field: ControllerRenderProps<RegistrationFormInput, 'schedule_id'>;
          }) => (
            <FormItem>
              <FormControl>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full text-xs font-bold bg-white h-9 border-slate-200">
                    <SelectValue placeholder="-- Pilih Paket Keberangkatan --">
                      {selectedSchedule ? (
                        <span className="flex items-center justify-between w-full pr-2">
                          <span>
                            {selectedSchedule.packages?.title} -{' '}
                            {new Date(
                              selectedSchedule.departure_date
                            ).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          {selectedSchedule.quota !== undefined && (
                            <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 ml-2">
                              Sisa Kuota:{' '}
                              {getRemainingQuota(
                                selectedSchedule.quota,
                                selectedSchedule.booked_count
                              )}
                            </span>
                          )}
                        </span>
                      ) : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSchedules.map((s) => {
                      const remaining = getRemainingQuota(
                        s.quota,
                        s.booked_count
                      );
                      const isFull = remaining !== null && remaining <= 0;

                      return (
                        <SelectItem
                          key={s.id}
                          value={s.id}
                          disabled={isFull}
                          className="text-xs font-medium cursor-pointer"
                        >
                          <div className="flex items-center justify-between w-full gap-4">
                            <span>
                              {s.packages?.title} -{' '}
                              {new Date(s.departure_date).toLocaleDateString(
                                'id-ID',
                                {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                }
                              )}
                            </span>
                            {remaining !== null && (
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  isFull
                                    ? 'bg-rose-100 text-rose-700'
                                    : remaining <= 5
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {isFull ? 'FULL' : `Sisa Kuota: ${remaining}`}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />
      )}

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <FormField
          control={form.control}
          name="room_type"
          render={({
            field,
          }: {
            field: ControllerRenderProps<RegistrationFormInput, 'room_type'>;
          }) => (
            <FormItem className="space-y-1">
              <FormLabel className="text-[11px] font-bold text-slate-700">
                Tipe Kamar
              </FormLabel>
              <FormControl>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full text-xs font-medium bg-white h-8.5 border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quad">Quad (4 Bed)</SelectItem>
                    <SelectItem value="triple">Triple (3 Bed)</SelectItem>
                    <SelectItem value="double">Double (2 Bed)</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />

        <div className="space-y-1">
          <FormLabel className="text-[11px] font-bold text-slate-700">
            Total Biaya ({memberCount} Jamaah)
          </FormLabel>
          <Input
            type="text"
            readOnly
            value={new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              maximumFractionDigits: 0,
            }).format(calculatedTotalPrice)}
            className="text-xs font-extrabold text-amber-700 bg-amber-100/50 border-amber-200/60 h-8.5"
          />
        </div>
      </div>
    </div>
  );
}
