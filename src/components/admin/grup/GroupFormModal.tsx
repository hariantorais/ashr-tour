'use client';

import { createGroupAction } from '@/lib/actions/group.actions';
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
  schedules: ScheduleOption[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function GroupFormModal({
  isOpen,
  schedules,
  onClose,
  onSuccess,
}: GroupFormModalProps) {
  const [generalError, setGeneralError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      schedule_id: schedules[0]?.id || '',
      name: '',
      group_type: 'bus',
      capacity: 40,
      notes: '',
    },
  });

  if (!isOpen) return null;

  const handleCloseModal = () => {
    setGeneralError(null);
    reset({
      schedule_id: schedules[0]?.id || '',
      name: '',
      group_type: 'bus',
      capacity: 40,
      notes: '',
    });
    onClose();
  };

  const onFormSubmit = async (data: CreateGroupInput) => {
    setGeneralError(null);
    const res = await createGroupAction(data);
    if (res.success) {
      reset();
      onSuccess();
      onClose();
    } else {
      setGeneralError(res.message || 'Gagal menyimpan grup.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-base">
            Buat Grup Baru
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
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Jadwal Keberangkatan / Paket{' '}
              <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('schedule_id')}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            >
              {schedules.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.packages?.title || 'Paket Umrah'} - Keberangkatan:{' '}
                  {new Date(s.departure_date).toLocaleDateString('id-ID')}
                </option>
              ))}
            </select>
            {errors.schedule_id && (
              <p className="text-xs text-rose-600 mt-1">
                {errors.schedule_id.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Grup / Bus / Kamar <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Misal: Bus 01 - Medina, Kamar 304 - Quad"
              {...register('name')}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            />
            {errors.name && (
              <p className="text-xs text-rose-600 mt-1">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kategori Grup
              </label>
              <select
                {...register('group_type')}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
              >
                <option value="bus">Bus Keberangkatan</option>
                <option value="room">Kamar Hotel</option>
                <option value="bimbingan">Rombongan Bimbingan</option>
                <option value="other">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kapasitas Maksimal
              </label>
              <input
                type="number"
                {...register('capacity', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
              />
              {errors.capacity && (
                <p className="text-xs text-rose-600 mt-1">
                  {errors.capacity.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan Tambahan
            </label>
            <textarea
              {...register('notes')}
              placeholder="Catatan bus / spesifikasi kamar..."
              rows={2}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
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
              Simpan Grup
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
