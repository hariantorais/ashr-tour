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
import {
  Form,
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
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  ChevronUp,
  Filter,
  Loader2,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ControllerRenderProps,
  SubmitHandler,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import type { RegistrationItem } from '../_lib/registration.actions';
import {
  registrationSchema,
  type RegistrationFormValues,
} from '../_lib/registration.schema';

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
  const [showFilter, setShowFilter] = useState(false);

  const now = useMemo(() => new Date(), []);
  const currentYear = useMemo(() => now.getFullYear().toString(), [now]);
  const currentMonth = useMemo(
    () => (now.getMonth() + 1).toString().padStart(2, '0'),
    [now]
  );

  const [filterYear, setFilterYear] = useState<string>(currentYear);
  const [filterMonth, setFilterMonth] = useState<string>(currentMonth);
  const [searchSchedule, setSearchSchedule] = useState<string>('');

  const getMonthName = (monthCode: string) => {
    const monthIndex = parseInt(monthCode, 10) - 1;
    return MONTH_NAMES[monthIndex] || 'Bulan';
  };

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

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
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
    control: form.control,
    name: 'family_members',
  });

  const selectedScheduleId = useWatch({
    control: form.control,
    name: 'schedule_id',
  });
  const selectedRoomType = useWatch({
    control: form.control,
    name: 'room_type',
  });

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

  const selectedSchedule = useMemo(() => {
    return schedules.find((s) => String(s.id) === String(selectedScheduleId));
  }, [schedules, selectedScheduleId]);

  // ✅ SOLUSI UTAMA: State synchronization during render (Tanpa Effect!)
  const [prevDataId, setPrevDataId] = useState<string | null>(null);
  const currentDataId = initialData?.id || null;

  if (isOpen && currentDataId !== prevDataId) {
    setPrevDataId(currentDataId);

    if (initialData?.schedules?.departure_date) {
      const depDate = new Date(initialData.schedules.departure_date);
      setFilterYear(depDate.getFullYear().toString());
      setFilterMonth((depDate.getMonth() + 1).toString().padStart(2, '0'));
    } else {
      setFilterYear(currentYear);
      setFilterMonth(currentMonth);
    }
    setSearchSchedule('');
    setShowFilter(false);
  }

  // Menyinkronkan nilai React Hook Form saat modal dibuka / data berganti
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

      form.reset({
        id: initialData.id,
        schedule_id: initialData.schedule_id,
        room_type: initialData.room_type,
        total_price: initialData.total_amount,
        status: initialData.status,
        agent_id: initialData.agent_id || '',
        family_members: jamaahList,
      });
    } else {
      form.reset({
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
    }
  }, [isOpen, initialData, form]);

  // Auto Select Jadwal Pertama (Asynchronous setTimeout untuk mencegah warning)
  useEffect(() => {
    if (filteredSchedules.length > 0 && !selectedScheduleId) {
      const timer = setTimeout(() => {
        form.setValue('schedule_id', filteredSchedules[0].id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [filteredSchedules, selectedScheduleId, form]);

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

  const handleClose = () => {
    setSearchSchedule('');
    setShowFilter(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-5">
        <DialogHeader className="pb-1 border-b border-slate-100">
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
          <div className="p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{generalError}</span>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onFormSubmit)}
            className="space-y-3.5"
          >
            {/* Section 1: Paket & Kamar */}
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

              {/* Filter Collapsible - 3 Kolom Presisi & Rapi */}
              {showFilter && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-0.5 animate-in fade-in duration-200">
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
                          const monthCode = (idx + 1)
                            .toString()
                            .padStart(2, '0');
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

                  <div className="space-y-1">
                    <FormLabel className="text-[11px] font-bold text-slate-700">
                      Cari Paket
                    </FormLabel>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                      <Input
                        type="text"
                        placeholder="Cari kata kunci..."
                        value={searchSchedule}
                        onChange={(e) => setSearchSchedule(e.target.value)}
                        className="h-8.5 pl-8 text-xs bg-white border-slate-200 w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Select Schedule */}
              {loadingSchedules ? (
                <div className="text-xs text-slate-400 flex items-center gap-2 py-1">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Memuat daftar
                  jadwal...
                </div>
              ) : filteredSchedules.length === 0 ? (
                <div className="p-2.5 bg-amber-100/60 border border-amber-200/80 rounded-lg text-xs text-amber-900 font-medium flex justify-between items-center">
                  <span>
                    Tidak ada keberangkatan paket pada{' '}
                    {getMonthName(filterMonth)} {filterYear}.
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
                    field: ControllerRenderProps<
                      RegistrationFormValues,
                      'schedule_id'
                    >;
                  }) => (
                    <FormItem>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full text-xs font-bold bg-white h-9 border-slate-200">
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
                      </FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )}
                />
              )}

              {/* Tipe Kamar & Total Biaya */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <FormField
                  control={form.control}
                  name="room_type"
                  render={({
                    field,
                  }: {
                    field: ControllerRenderProps<
                      RegistrationFormValues,
                      'room_type'
                    >;
                  }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-[11px] font-bold text-slate-700">
                        Tipe Kamar
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full text-xs font-medium bg-white h-8.5 border-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="quad">Quad (4 Bed)</SelectItem>
                            <SelectItem value="triple">
                              Triple (3 Bed)
                            </SelectItem>
                            <SelectItem value="double">
                              Double (2 Bed)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )}
                />

                <div className="space-y-1">
                  <FormLabel className="text-[11px] font-bold text-slate-700">
                    Total Biaya ({fields.length} Jamaah)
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

            {/* Section 2: Anggota Keluarga / Jamaah */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-500" /> Anggota Jamaah
                  / Rombongan ({fields.length})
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
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-bold h-7 px-2.5 cursor-pointer"
                >
                  <Plus className="h-3 w-3 mr-1" /> Tambah Anggota
                </Button>
              </div>

              <div className="space-y-2.5">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="p-3 bg-slate-50/60 border border-slate-200 rounded-xl space-y-2 relative"
                  >
                    <div className="flex justify-between items-center border-b border-slate-200/60 pb-1.5">
                      <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px]">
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
                          className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-6 px-1.5 text-[10px] font-semibold cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3 mr-1" /> Hapus
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {/* Nama Lengkap */}
                      <FormField
                        control={form.control}
                        name={`family_members.${index}.full_name`}
                        render={({
                          field,
                        }: {
                          field: ControllerRenderProps<
                            RegistrationFormValues,
                            `family_members.${number}.full_name`
                          >;
                        }) => (
                          <FormItem className="space-y-1">
                            <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                              Nama Lengkap (KTP)
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Contoh: Ahmad Fulan"
                                className="text-xs bg-white h-8"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-2">
                        {/* NIK */}
                        <FormField
                          control={form.control}
                          name={`family_members.${index}.identity_number`}
                          render={({
                            field,
                          }: {
                            field: ControllerRenderProps<
                              RegistrationFormValues,
                              `family_members.${number}.identity_number`
                            >;
                          }) => (
                            <FormItem className="space-y-1">
                              <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                                NIK (16 Digit)
                              </FormLabel>
                              <FormControl>
                                <Input
                                  maxLength={16}
                                  placeholder="3201234567890001"
                                  className="text-xs bg-white h-8"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage className="text-[10px]" />
                            </FormItem>
                          )}
                        />

                        {/* WhatsApp */}
                        <FormField
                          control={form.control}
                          name={`family_members.${index}.phone_number`}
                          render={({
                            field,
                          }: {
                            field: ControllerRenderProps<
                              RegistrationFormValues,
                              `family_members.${number}.phone_number`
                            >;
                          }) => (
                            <FormItem className="space-y-1">
                              <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                                No. WhatsApp
                              </FormLabel>
                              <FormControl>
                                <Input
                                  maxLength={14}
                                  placeholder="081234567890"
                                  className="text-xs bg-white h-8"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage className="text-[10px]" />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {/* Jenis Kelamin */}
                        <FormField
                          control={form.control}
                          name={`family_members.${index}.gender`}
                          render={({
                            field,
                          }: {
                            field: ControllerRenderProps<
                              RegistrationFormValues,
                              `family_members.${number}.gender`
                            >;
                          }) => (
                            <FormItem className="space-y-1">
                              <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                                Jenis Kelamin
                              </FormLabel>
                              <FormControl>
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger className="w-full text-xs font-medium bg-white h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="male">
                                      Laki-Laki
                                    </SelectItem>
                                    <SelectItem value="female">
                                      Perempuan
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage className="text-[10px]" />
                            </FormItem>
                          )}
                        />

                        {/* Email */}
                        <FormField
                          control={form.control}
                          name={`family_members.${index}.email`}
                          render={({
                            field,
                          }: {
                            field: ControllerRenderProps<
                              RegistrationFormValues,
                              `family_members.${number}.email`
                            >;
                          }) => (
                            <FormItem className="space-y-1">
                              <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                                Email (Opsional)
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="ahmad@gmail.com"
                                  className="text-xs bg-white h-8"
                                  {...field}
                                  value={field.value ?? ''}
                                />
                              </FormControl>
                              <FormMessage className="text-[10px]" />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                disabled={form.formState.isSubmitting}
                onClick={handleClose}
                className="text-xs font-bold h-8 cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-8 cursor-pointer"
              >
                {form.formState.isSubmitting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                )}
                {initialData
                  ? 'Simpan Perubahan'
                  : `Proses Pendaftaran (${fields.length} Orang)`}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
