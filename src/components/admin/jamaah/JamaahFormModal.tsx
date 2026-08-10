'use client';

import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { JamaahDetailItem } from '@/lib/actions/jamaah.actions';
import { getRegistrationsAction } from '@/lib/actions/registration.actions';
import { jamaahSchema, type JamaahFormValues } from '@/schemas/jamaah.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';

// HAPUS INTERFACE JamaahDetailItem DARI FILE INI KARENA SUDAH DI-IMPORT DI ATAS

interface RegistrationOption {
  id: string;
  registration_number: string;
  schedules?: {
    packages?: {
      title: string;
    };
  };
}

interface JamaahFormModalProps {
  isOpen: boolean;
  initialData?: JamaahDetailItem | null;
  onClose: () => void;
  onSubmit: (
    values: JamaahFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export default function JamaahFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}: JamaahFormModalProps) {
  const [registrations, setRegistrations] = useState<RegistrationOption[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(true);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JamaahFormValues>({
    resolver: zodResolver(jamaahSchema),
    defaultValues: {
      id: '',
      registration_id: '',
      full_name: '',
      nik: '',
      passport_number: '',
      passport_expiry: '',
      phone: '',
      email: '',
      gender: 'L',
      birth_date: '',
      address: '',
      emergency_contact: '',
      emergency_phone: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      reset({
        id: initialData.id || '',
        registration_id: initialData.registration_id,
        full_name: initialData.full_name,
        nik: initialData.nik,
        passport_number: initialData.passport_number || '',
        passport_expiry: initialData.passport_expiry || '',
        phone: initialData.phone,
        email: initialData.email || '',
        gender: initialData.gender as 'L' | 'P',
        birth_date: initialData.birth_date,
        address: initialData.address || '',
        emergency_contact: initialData.emergency_contact || '',
        emergency_phone: initialData.emergency_phone || '',
      });
    } else {
      reset({
        id: '',
        registration_id: '',
        full_name: '',
        nik: '',
        passport_number: '',
        passport_expiry: '',
        phone: '',
        email: '',
        gender: 'L',
        birth_date: '',
        address: '',
        emergency_contact: '',
        emergency_phone: '',
      });
    }

    let isMounted = true;
    async function loadRegistrations() {
      try {
        const data = await getRegistrationsAction();
        if (isMounted) {
          const list = (data as unknown as RegistrationOption[]) || [];
          setRegistrations(list);
          if (list.length > 0 && !initialData) {
            reset((prev) => ({ ...prev, registration_id: list[0].id }));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoadingRegs(false);
      }
    }

    void loadRegistrations();
    return () => {
      isMounted = false;
    };
  }, [isOpen, initialData, reset]);

  const onFormSubmit: SubmitHandler<JamaahFormValues> = async (data) => {
    setGeneralError(null);
    try {
      const res = await onSubmit(data);
      if (!res.success) {
        setGeneralError(res.message || 'Gagal menyimpan data jamaah.');
      }
    } catch (err: unknown) {
      setGeneralError((err as Error).message || 'Terjadi kesalahan sistem.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {initialData ? 'Edit Data Jamaah' : 'Tambah Jamaah Baru'}
            </h2>
            <p className="text-xs text-slate-500">
              Kelola identitas fisik dan dokumen resmi perorangan jamaah.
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
          className="space-y-4"
        >
          <div>
            <label className="label-field">
              No. Pendaftaran (Registration){' '}
              <span className="text-red-500">*</span>
            </label>
            {loadingRegs ? (
              <div className="text-xs text-slate-400 py-2 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar
                registrasi...
              </div>
            ) : (
              <select
                {...register('registration_id')}
                className="input-field bg-white"
              >
                {registrations.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.registration_number} -{' '}
                    {r.schedules?.packages?.title || 'Paket Umroh'}
                  </option>
                ))}
              </select>
            )}
            {errors.registration_id && (
              <p className="text-xs text-red-600 mt-1">
                {errors.registration_id.message}
              </p>
            )}
          </div>

          <Input
            label="Nama Lengkap (Sesuai Paspor / KTP)"
            required
            placeholder="Ahmad Fulan"
            error={errors.full_name}
            {...register('full_name')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="NIK (16 Digit)"
              required
              placeholder="3201234567890001"
              error={errors.nik}
              {...register('nik')}
            />

            <Input
              label="Nomor WhatsApp"
              required
              placeholder="081234567890"
              error={errors.phone}
              {...register('phone')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Jenis Kelamin"
              required
              options={[
                { label: 'Laki-Laki', value: 'L' },
                { label: 'Perempuan', value: 'P' },
              ]}
              error={errors.gender}
              {...register('gender')}
            />

            <Input
              label="Tanggal Lahir"
              required
              type="date"
              error={errors.birth_date}
              {...register('birth_date')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nomor Paspor (Opsional)"
              placeholder="A1234567"
              error={errors.passport_number}
              {...register('passport_number')}
            />

            <Input
              label="Kadaluarsa Paspor (Opsional)"
              type="date"
              error={errors.passport_expiry}
              {...register('passport_expiry')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Kontak Darurat (Nama)"
              placeholder="Bapak Fulan"
              error={errors.emergency_contact}
              {...register('emergency_contact')}
            />

            <Input
              label="HP Kontak Darurat"
              placeholder="081987654321"
              error={errors.emergency_phone}
              {...register('emergency_phone')}
            />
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
              Simpan Jamaah
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
