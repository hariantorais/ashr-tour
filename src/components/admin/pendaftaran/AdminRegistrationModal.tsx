'use client';

import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { RegistrationItem } from '@/lib/actions/registration.actions';
import { getSchedulesAction } from '@/lib/actions/schedule.actions';
import {
  registrationSchema,
  type RegistrationFormValues,
} from '@/schemas/registration.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Calendar,
  Loader2,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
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
  const [schedules, setSchedules] = useState<ScheduleOption[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const defaultFormValues: RegistrationFormValues = useMemo(() => {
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

      return {
        id: initialData.id,
        schedule_id: initialData.schedule_id,
        room_type: initialData.room_type,
        total_price: initialData.total_amount,
        status: initialData.status,
        agent_id: initialData.agent_id || '',
        family_members: jamaahList,
      };
    }

    return {
      id: '',
      schedule_id: schedules.length > 0 ? schedules[0].id : '',
      room_type: 'quad',
      total_price: schedules.length > 0 ? schedules[0].price_quad || 0 : 0,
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
    };
  }, [initialData, schedules]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(
      registrationSchema
    ) as Resolver<RegistrationFormValues>,
    values: defaultFormValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'family_members',
  });

  const selectedScheduleId = useWatch({ control, name: 'schedule_id' });
  const selectedRoomType = useWatch({ control, name: 'room_type' });

  const calculatedTotalPrice = useMemo(() => {
    if (!selectedScheduleId || schedules.length === 0) return 0;
    const selected = schedules.find((s) => s.id === selectedScheduleId);
    if (!selected) return 0;

    let basePrice = selected.price_quad;
    if (selectedRoomType === 'double')
      basePrice = selected.price_double || selected.price_quad;
    else if (selectedRoomType === 'triple')
      basePrice = selected.price_triple || selected.price_quad;

    const memberCount = fields.length > 0 ? fields.length : 1;
    return basePrice * memberCount;
  }, [selectedScheduleId, selectedRoomType, schedules, fields.length]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    async function fetchSchedules() {
      try {
        setLoadingSchedules(true);
        const data = await getSchedulesAction();
        if (isMounted) {
          setSchedules((data as ScheduleOption[]) || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoadingSchedules(false);
      }
    }

    void fetchSchedules();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  const onFormSubmit: SubmitHandler<RegistrationFormValues> = async (data) => {
    setGeneralError(null);
    try {
      const payload = { ...data, total_price: calculatedTotalPrice };
      const res = await onSubmit(payload);
      if (!res.success) {
        setGeneralError(res.message || 'Gagal mendaftarkan rombongan jamaah.');
      }
    } catch (err: unknown) {
      setGeneralError((err as Error).message || 'Terjadi kesalahan sistem.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {initialData
                ? 'Edit Data Pendaftaran Keluarga'
                : 'Pendaftaran Jamaah & Keluarga'}
            </h2>
            <p className="text-xs text-slate-500">
              Daftarkan satu jamaah atau satu rombongan keluarga dalam 1
              transaksi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {generalError && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span>{generalError}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onFormSubmit)}
          noValidate
          className="space-y-5"
        >
          <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-3">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-amber-600" /> Paket
              Keberangkatan & Akomodasi
            </label>

            {loadingSchedules ? (
              <div className="text-xs text-slate-400 flex items-center gap-2 py-1">
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat jadwal
                paket...
              </div>
            ) : (
              <div>
                <select
                  {...register('schedule_id')}
                  className={`w-full px-3.5 py-1.5 border rounded-lg text-xs font-bold text-slate-900 bg-white focus:outline-none ${
                    errors.schedule_id
                      ? '!border-red-500'
                      : 'border-slate-200 focus:border-amber-500'
                  }`}
                >
                  {schedules.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.packages?.title} -{' '}
                      {new Date(s.departure_date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Select
                label="Tipe Kamar"
                required
                options={[
                  { label: 'Quad (4 Bed)', value: 'quad' },
                  { label: 'Triple (3 Bed)', value: 'triple' },
                  { label: 'Double (2 Bed)', value: 'double' },
                ]}
                error={errors.room_type}
                {...register('room_type')}
              />

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">
                  Total Biaya ({fields.length} Jamaah)
                </label>
                <input
                  type="text"
                  readOnly
                  value={new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    maximumFractionDigits: 0,
                  }).format(calculatedTotalPrice)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-extrabold text-amber-700 bg-amber-100/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <User className="h-4 w-4 text-slate-500" /> Daftar Anggota
                Keluarga / Jamaah ({fields.length})
              </h3>
              <button
                type="button"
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
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Anggota Keluarga
              </button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="p-4 bg-slate-50/60 border border-slate-200 rounded-2xl space-y-3 relative transition-all"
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
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <Input
                    label="Nama Lengkap (Sesuai KTP)"
                    required
                    placeholder="Contoh: Ahmad Fulan"
                    error={errors.family_members?.[index]?.full_name}
                    {...register(`family_members.${index}.full_name`)}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="NIK (16 Digit)"
                      required
                      isNumericOnly
                      maxLength={16}
                      placeholder="3201234567890001"
                      error={errors.family_members?.[index]?.identity_number}
                      {...register(`family_members.${index}.identity_number`)}
                    />

                    <Input
                      label="Nomor WhatsApp"
                      required
                      isNumericOnly
                      maxLength={14}
                      placeholder="081234567890"
                      error={errors.family_members?.[index]?.phone_number}
                      {...register(`family_members.${index}.phone_number`)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Select
                      label="Jenis Kelamin"
                      required
                      options={[
                        { label: 'Laki-Laki', value: 'male' },
                        { label: 'Perempuan', value: 'female' },
                      ]}
                      error={errors.family_members?.[index]?.gender}
                      {...register(`family_members.${index}.gender`)}
                    />

                    <Input
                      label="Email (Opsional)"
                      type="email"
                      placeholder="ahmad@gmail.com"
                      error={errors.family_members?.[index]?.email}
                      {...register(`family_members.${index}.email`)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {initialData
                ? 'Simpan Perubahan'
                : `Proses Pendaftaran (${fields.length} Orang)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
