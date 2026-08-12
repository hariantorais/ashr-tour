'use client';

import { Input } from '@/components/ui/CustomInput';
import { Select } from '@/components/ui/CustomSelect';
import {
  createGroupAction,
  updateGroupAction,
  type GroupDetailItem,
} from '@/lib/actions/group.actions';
import {
  createGroupSchema,
  type CreateGroupInput,
} from '@/schemas/group.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

interface ScheduleOption {
  id: string;
  departure_date: string;
  packages?: {
    title: string;
  } | null;
}

interface GroupFormModalProps {
  isOpen: boolean;
  initialData?: GroupDetailItem | null;
  schedules: ScheduleOption[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function GroupFormModal({
  isOpen,
  initialData,
  schedules,
  onClose,
  onSuccess,
}: GroupFormModalProps) {
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Clean tags [Kategori: ...] from notes for UI rendering
  let defaultNotes = initialData?.notes || '';
  if (defaultNotes.includes('[Kategori:')) {
    defaultNotes = defaultNotes.replace(/\[Kategori:\s*\w+\]\s*/g, '').trim();
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(createGroupSchema),
    values: {
      schedule_id: initialData?.schedule_id || schedules[0]?.id || '',
      name: initialData?.group_name || '',
      group_type:
        (initialData?.group_type as 'bus' | 'room' | 'bimbingan' | 'other') ||
        'bus',
      capacity: initialData?.max_capacity || initialData?.capacity || 40,
      notes: defaultNotes,
    },
  });

  if (!isOpen) return null;

  const handleCloseModal = () => {
    setGeneralError(null);
    reset();
    onClose();
  };

  const onFormSubmit = async (data: CreateGroupInput) => {
    setGeneralError(null);

    const res = initialData
      ? await updateGroupAction({ ...data, id: initialData.id })
      : await createGroupAction(data);

    if (res.success) {
      reset();
      onSuccess();
      onClose();
    } else {
      setGeneralError(res.message || 'Gagal menyimpan grup.');
    }
  };

  const scheduleSelectOptions = schedules.map((s) => ({
    value: s.id,
    label: `${s.packages?.title || 'Paket Umrah'} - Keberangkatan: ${new Date(
      s.departure_date
    ).toLocaleDateString('id-ID')}`,
  }));

  const categoryOptions = [
    { value: 'bus', label: 'Bus Keberangkatan' },
    { value: 'room', label: 'Kamar Hotel' },
    { value: 'bimbingan', label: 'Rombongan Bimbingan' },
    { value: 'other', label: 'Lainnya' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-base">
            {initialData ? 'Edit Data Grup' : 'Buat Grup Baru'}
          </h3>
          <button
            type="button"
            onClick={handleCloseModal}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {generalError && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium">
            {generalError}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onFormSubmit)}
          className="space-y-4"
          noValidate
        >
          {/* Custom Select Component */}
          <Select
            label="Jadwal Keberangkatan / Paket"
            required
            options={scheduleSelectOptions}
            error={errors.schedule_id}
            {...register('schedule_id')}
          />

          {/* Custom Input Component */}
          <Input
            label="Nama Grup / Bus / Kamar"
            required
            placeholder="Misal: Bus 01 - Medina, Kamar 304 - Quad"
            error={errors.name}
            {...register('name')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Custom Select Component */}
            <Select
              label="Kategori Grup"
              options={categoryOptions}
              error={errors.group_type}
              {...register('group_type')}
            />

            {/* Custom Input Component dengan numeric mode */}
            <Input
              label="Kapasitas Maksimal"
              type="number"
              required
              isNumericOnly
              error={errors.capacity}
              {...register('capacity', { valueAsNumber: true })}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-700">
              Catatan Tambahan
            </label>
            <textarea
              {...register('notes')}
              placeholder="Catatan bus / spesifikasi kamar..."
              rows={2}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-900 transition-colors bg-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {initialData ? 'Perbarui Grup' : 'Simpan Grup'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
