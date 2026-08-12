'use client';

import { getSchedulesAction } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { RegistrationItem } from '@/lib/actions/registration.actions';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import {
  registrationSchema,
  type RegistrationFormValues,
} from '@/schemas/registration.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Calendar,
  Loader2,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Controller,
  SubmitHandler,
  useFieldArray,
  useForm,
  useWatch,
  type Resolver,
} from 'react-hook-form';

interface ScheduleOption {
  id: string;
  departure_date: string;
  price_quad: number;
  price_triple?: number | null;
  price_double?: number | null;
  packages?: {
    title: string;
  };
}

interface AdminRegistrationModalProps {
  isOpen: boolean;
  initialData?: RegistrationItem | null;
  onClose: () => void;
  onSubmit: (
    values: RegistrationFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export default function AdminRegistrationModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}: AdminRegistrationModalProps) {
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Inisialisasi Tahun & Bulan Filter
  const now = useMemo(() => new Date(), []);
  const currentYear = useMemo(() => now.getFullYear().toString(), [now]);
  const currentMonth = useMemo(
    () => (now.getMonth() + 1).toString().padStart(2, '0'),
    [now]
  );

  const [filterYear, setFilterYear] = useState<string>(currentYear);
  const [filterMonth, setFilterMonth] = useState<string>(currentMonth);
  const [searchSchedule, setSearchSchedule] = useState<string>('');

  // Helper Nama Bulan
  const getMonthName = (monthCode: string) => {
    const monthIndex = parseInt(monthCode, 10) - 1;
    return MONTH_NAMES[monthIndex] || 'Bulan';
  };

  // 1. Fetch Seluruh Jadwal Keberangkatan dengan React Query
  const { data: schedules = [], isLoading: loadingSchedules } = useQuery<
    ScheduleOption[]
  >({
    queryKey: ['schedules-options'],
    queryFn: async () => {
      const data = await getSchedulesAction();
      return (data as ScheduleOption[]) || [];
    },
    enabled: isOpen,
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(
      registrationSchema
    ) as Resolver<RegistrationFormValues>,
    defaultValues: {
      id: '',
      schedule_id: '',
      room_type: 'quad',
      total_price: 0,
      status: 'pending',
      agent_id: '',
      family_members: [
        {
          full_name: '',
          identity_number: '',
          phone_number: '',
          email: '',
          gender: 'male',
          relationship: 'head',
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'family_members',
  });

  const selectedScheduleId = useWatch({ control, name: 'schedule_id' });
  const selectedRoomType = useWatch({ control, name: 'room_type' });

  // Daftar tahun unik
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    yearsSet.add(currentYear);
    schedules.forEach((item) => {
      if (item.departure_date) {
        const year = new Date(item.departure_date).getFullYear().toString();
        yearsSet.add(year);
      }
    });
    return Array.from(yearsSet).sort();
  }, [schedules, currentYear]);

  // Filtering Jadwal Keberangkatan berdasarkan Filter Tahun, Bulan, & Keyword Cari
  const filteredSchedules = useMemo(() => {
    return schedules.filter((item) => {
      if (!item.departure_date) return false;
      const dateObj = new Date(item.departure_date);
      const itemYear = dateObj.getFullYear().toString();
      const itemMonth = (dateObj.getMonth() + 1).toString().padStart(2, '0');

      const matchesYear = itemYear === filterYear;
      const matchesMonth = itemMonth === filterMonth;
      const matchesSearch = item.packages?.title
        ?.toLowerCase()
        .includes(searchSchedule.toLowerCase());

      return matchesYear && matchesMonth && matchesSearch;
    });
  }, [schedules, filterYear, filterMonth, searchSchedule]);

  // Cari objek schedule yang aktif berdasarkan ID terpilih
  const selectedSchedule = useMemo(() => {
    return schedules.find((s) => String(s.id) === String(selectedScheduleId));
  }, [schedules, selectedScheduleId]);

  // Synchronize Form State & Auto Adjust Filter ketika Modal Dibuka
  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      const jamaahList =
        initialData.jamaah && initialData.jamaah.length > 0
          ? initialData.jamaah.map((j) => ({
              id: j.id,
              full_name: j.full_name || '',
              identity_number: j.nik_encrypted || '',
              phone_number: j.phone_encrypted || '',
              email: j.email_encrypted || '',
              gender: 'male' as const,
              relationship: 'head' as const,
            }))
          : [
              {
                full_name: '',
                identity_number: '',
                phone_number: '',
                email: '',
                gender: 'male' as const,
                relationship: 'head' as const,
              },
            ];

      reset({
        id: initialData.id,
        schedule_id: initialData.schedule_id,
        room_type: initialData.room_type,
        total_price: initialData.total_amount,
        status: initialData.status,
        agent_id: initialData.agent_id || '',
        family_members: jamaahList,
      });

      // Sesuaikan filter modal mengikuti tanggal dari data edit
      if (initialData.schedules?.departure_date) {
        const depDate = new Date(initialData.schedules.departure_date);
        setFilterYear(depDate.getFullYear().toString());
        setFilterMonth((depDate.getMonth() + 1).toString().padStart(2, '0'));
      }
    } else {
      reset({
        id: '',
        schedule_id: '',
        room_type: 'quad',
        total_price: 0,
        status: 'pending',
        agent_id: '',
        family_members: [
          {
            full_name: '',
            identity_number: '',
            phone_number: '',
            email: '',
            gender: 'male',
            relationship: 'head',
          },
        ],
      });
      setSearchSchedule('');
    }
  }, [isOpen, initialData, reset]);

  // Auto Select Jadwal pertama dari hasil filter saat periode filter berubah
  useEffect(() => {
    if (filteredSchedules.length > 0 && !selectedScheduleId) {
      setValue('schedule_id', filteredSchedules[0].id);
    }
  }, [filteredSchedules, selectedScheduleId, setValue]);

  const calculatedTotalPrice = useMemo(() => {
    if (!selectedSchedule) return 0;

    let basePrice = selectedSchedule.price_quad;
    if (selectedRoomType === 'double')
      basePrice = selectedSchedule.price_double || selectedSchedule.price_quad;
    else if (selectedRoomType === 'triple')
      basePrice = selectedSchedule.price_triple || selectedSchedule.price_quad;

    const memberCount = fields.length > 0 ? fields.length : 1;
    return basePrice * memberCount;
  }, [selectedSchedule, selectedRoomType, fields.length]);

  const onFormSubmit: SubmitHandler<RegistrationFormValues> = async (data) => {
    setGeneralError(null);
    try {
      const payload = { ...data, total_price: calculatedTotalPrice };
      const res = await onSubmit(payload);
      if (!res.success) {
        setGeneralError(res.message || 'Gagal mendaftarkan rombongan jamaah.');
      }
    } catch (err: unknown) {
      setGeneralError(
        err instanceof Error ? err.message : 'Terjadi kesalahan sistem.'
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900">
            {initialData
              ? 'Edit Data Pendaftaran Keluarga'
              : 'Pendaftaran Jamaah & Keluarga'}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Daftarkan satu jamaah atau satu rombongan keluarga dalam 1
            transaksi.
          </DialogDescription>
        </DialogHeader>

        {generalError && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5 py-2">
          {/* Card Filter Periode & Pemilihan Paket Keberangkatan */}
          <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-3">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-amber-600" /> Filter & Pilih
              Paket Keberangkatan
            </label>

            {/* Controls Filter Modal (Tahun, Bulan, Search) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-2 bg-white/80 border border-amber-200/60 rounded-xl">
              {/* Select Tahun */}
              <Select
                value={filterYear}
                onValueChange={(val) => {
                  if (val) {
                    setFilterYear(val);
                    setValue('schedule_id', '');
                  }
                }}
              >
                <SelectTrigger className="h-8.5 text-xs font-bold bg-white border-slate-200">
                  <SelectValue>{`Tahun ${filterYear}`}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {availableYears.map((yr) => (
                    <SelectItem
                      key={yr}
                      value={yr}
                      className="text-xs font-bold"
                    >
                      Tahun {yr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Select Bulan */}
              <Select
                value={filterMonth}
                onValueChange={(val) => {
                  if (val) {
                    setFilterMonth(val);
                    setValue('schedule_id', '');
                  }
                }}
              >
                <SelectTrigger className="h-8.5 text-xs font-bold bg-white border-slate-200">
                  <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-amber-600" />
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

              {/* Input Search Kata Kunci Paket */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Cari paket..."
                  value={searchSchedule}
                  onChange={(e) => setSearchSchedule(e.target.value)}
                  className="h-8.5 pl-8 text-xs bg-white"
                />
              </div>
            </div>

            {/* Dropdown Hasil Filter Jadwal */}
            {loadingSchedules ? (
              <div className="text-xs text-slate-400 flex items-center gap-2 py-1">
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar
                jadwal...
              </div>
            ) : filteredSchedules.length === 0 ? (
              <div className="p-3 bg-amber-100/50 border border-amber-200/60 rounded-xl text-xs text-amber-900 font-medium">
                Tidak ada keberangkatan paket pada {getMonthName(filterMonth)}{' '}
                {filterYear}.
              </div>
            ) : (
              <Controller
                control={control}
                name="schedule_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full text-xs font-bold bg-white h-10">
                      <SelectValue placeholder="-- Pilih Paket Keberangkatan --">
                        {selectedSchedule
                          ? `${selectedSchedule.packages?.title} - ${new Date(
                              selectedSchedule.departure_date
                            ).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}`
                          : undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {filteredSchedules.map((s) => (
                        <SelectItem
                          key={s.id}
                          value={s.id}
                          className="text-xs font-medium"
                        >
                          {s.packages?.title} -{' '}
                          {new Date(s.departure_date).toLocaleDateString(
                            'id-ID',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            }
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}

            {/* Pilihan Tipe Kamar & Total Biaya */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">
                  Tipe Kamar
                </label>
                <Controller
                  control={control}
                  name="room_type"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full text-xs font-medium bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quad">Quad (4 Bed)</SelectItem>
                        <SelectItem value="triple">Triple (3 Bed)</SelectItem>
                        <SelectItem value="double">Double (2 Bed)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">
                  Total Biaya ({fields.length} Jamaah)
                </label>
                <Input
                  type="text"
                  readOnly
                  value={new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    maximumFractionDigits: 0,
                  }).format(calculatedTotalPrice)}
                  className="text-xs font-extrabold text-amber-700 bg-amber-100/50"
                />
              </div>
            </div>
          </div>

          {/* Daftar Anggota Keluarga */}
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <User className="h-4 w-4 text-slate-500" /> Daftar Anggota
                Keluarga / Jamaah ({fields.length})
              </h3>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  append({
                    full_name: '',
                    identity_number: '',
                    phone_number: '',
                    email: '',
                    gender: 'male',
                    relationship: 'spouse',
                  })
                }
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-bold h-8"
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Tambah Anggota
              </Button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="p-4 bg-slate-50/60 border border-slate-200 rounded-2xl space-y-3 relative"
              >
                <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
                  <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px]">
                      {index + 1}
                    </span>
                    {index === 0
                      ? 'Jamaah Utama (Penanggung Jawab)'
                      : `Anggota Keluarga #${index + 1}`}
                  </span>

                  {index > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-7 text-xs font-semibold"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Hapus
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Nama Lengkap (Sesuai KTP)
                    </label>
                    <Input
                      placeholder="Contoh: Ahmad Fulan"
                      className="text-xs bg-white"
                      {...register(`family_members.${index}.full_name`)}
                    />
                    {errors.family_members?.[index]?.full_name && (
                      <p className="text-[10px] text-rose-500">
                        {errors.family_members[index]?.full_name?.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        NIK (16 Digit)
                      </label>
                      <Input
                        maxLength={16}
                        placeholder="3201234567890001"
                        className="text-xs bg-white"
                        {...register(`family_members.${index}.identity_number`)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Nomor WhatsApp
                      </label>
                      <Input
                        maxLength={14}
                        placeholder="081234567890"
                        className="text-xs bg-white"
                        {...register(`family_members.${index}.phone_number`)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Jenis Kelamin
                      </label>
                      <Controller
                        control={control}
                        name={`family_members.${index}.gender`}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger className="w-full text-xs font-medium bg-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Laki-Laki</SelectItem>
                              <SelectItem value="female">Perempuan</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Email (Opsional)
                      </label>
                      <Input
                        type="email"
                        placeholder="ahmad@gmail.com"
                        className="text-xs bg-white"
                        {...register(`family_members.${index}.email`)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="text-xs font-bold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
            >
              {isSubmitting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              )}
              {initialData
                ? 'Simpan Perubahan'
                : `Proses Pendaftaran (${fields.length} Orang)`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
