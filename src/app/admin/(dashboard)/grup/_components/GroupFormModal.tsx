'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  createGroupAction,
  updateGroupAction,
  type GroupDetailItem,
} from '@/app/admin/(dashboard)/grup/_lib/group.actions';
import {
  createGroupSchema,
  type CreateGroupInput,
} from '@/app/admin/(dashboard)/grup/_lib/group.schema';
import { Input } from '@/components/ui/CustomInput';
import { Select } from '@/components/ui/CustomSelect';
import { useToast } from '@/hooks/use-toast';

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
}

const DEFAULT_CATEGORIES = [
  'Bus',
  'Kamar',
  'Rombongan Bimbingan',
  'Kereta Cepat',
  'Restoran / Catering',
];

// Map konfigurasi UI kontekstual berdasarkan kategori terpilih
const CATEGORY_CONFIG: Record<
  string,
  {
    nameLabel: string;
    namePlaceholder: string;
    defaultCapacity: number;
    notesPlaceholder: string;
  }
> = {
  Bus: {
    nameLabel: 'Nama / Nomor Bus',
    namePlaceholder: 'Misal: Bus 01 - Executive, Bus VIP Alpha',
    defaultCapacity: 45,
    notesPlaceholder: 'Nomor plat bus, nama sopir, atau kontak pihak armada...',
  },
  Kamar: {
    nameLabel: 'Nomor Kamar & Tipe',
    namePlaceholder: 'Misal: Kamar 304 (Quad Makkah), Suite 501',
    defaultCapacity: 4,
    notesPlaceholder:
      'Spesifikasi bed, view masjid, atau catatan khusus hotel...',
  },
  'Rombongan Bimbingan': {
    nameLabel: 'Nama Kloter / Rombongan',
    namePlaceholder: 'Misal: Rombongan Ustadz Ahmad, Kloter Utama',
    defaultCapacity: 50,
    notesPlaceholder: 'Jadwal manasik khusus atau catatan pembimbing...',
  },
  'Kereta Cepat': {
    nameLabel: 'Nomor Gerbong / Rombongan Train',
    namePlaceholder: 'Misal: Haramain Carriage 03, Gerbong Ekonomi VIP',
    defaultCapacity: 40,
    notesPlaceholder: 'Jam keberangkatan kereta cepat, kode booking tiket...',
  },
  'Restoran / Catering': {
    nameLabel: 'Nomor Meja / Grup Catering',
    namePlaceholder: 'Misal: Meja Rombongan A, Buffet VIP Resto 2',
    defaultCapacity: 10,
    notesPlaceholder: 'Alergi makanan jamaah atau menu khusus...',
  },
};

export default function GroupFormModal({
  isOpen,
  initialData,
  schedules,
  onClose,
}: GroupFormModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isCustomCategory, setIsCustomCategory] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(createGroupSchema),
    values: {
      schedule_id: initialData?.schedule_id || schedules[0]?.id || '',
      name: initialData?.group_name || '',
      group_type: initialData?.group_type || 'Bus',
      capacity: initialData?.max_capacity || 45,
      notes: initialData?.notes || '',
    },
  });

  // Observe perubahan jenis grup secara real-time
  const selectedGroupType = useWatch({
    control,
    name: 'group_type',
  });

  // Dapatkan konfigurasi UI kontekstual berdasarkan kategori aktif
  const currentConfig = CATEGORY_CONFIG[selectedGroupType] || {
    nameLabel: 'Nama Grup',
    namePlaceholder: 'Ketik nama grup...',
    defaultCapacity: 40,
    notesPlaceholder: 'Catatan tambahan...',
  };

  // Otomatis sesuaikan kapasitas default saat kategori berubah (jika membuat grup baru)
  useEffect(() => {
    if (
      !initialData &&
      selectedGroupType &&
      CATEGORY_CONFIG[selectedGroupType]
    ) {
      setValue('capacity', CATEGORY_CONFIG[selectedGroupType].defaultCapacity);
    }
  }, [selectedGroupType, initialData, setValue]);

  const formMutation = useMutation({
    mutationFn: async (data: CreateGroupInput) => {
      const res = initialData
        ? await updateGroupAction({ ...data, id: initialData.id })
        : await createGroupAction(data);

      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (res) => {
      reset();
      setIsCustomCategory(false);
      toast({ title: 'Berhasil', description: res.message });
      queryClient.invalidateQueries({ queryKey: ['admin-groups-list'] });
      onClose();
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal Menyimpan',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  if (!isOpen) return null;

  const scheduleSelectOptions = schedules.map((s) => ({
    value: s.id,
    label: `${s.packages?.title || 'Paket Umrah'} - ${new Date(
      s.departure_date
    ).toLocaleDateString('id-ID')}`,
  }));

  const categoryOptions = DEFAULT_CATEGORIES.map((cat) => ({
    value: cat,
    label: cat,
  }));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-base">
            {initialData ? 'Edit Data Grup' : 'Buat Grup Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit((data) => formMutation.mutate(data))}
          className="space-y-4"
          noValidate
        >
          {/* 1. Pilih Jadwal */}
          <Select
            label="Jadwal Keberangkatan / Paket"
            required
            options={scheduleSelectOptions}
            error={errors.schedule_id}
            {...register('schedule_id')}
          />

          {/* 2. Pilih Jenis Kategori Grup Terlebih Dahulu */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Langkah 1: Pilih Jenis Grup{' '}
                <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  const nextCustomState = !isCustomCategory;
                  setIsCustomCategory(nextCustomState);
                  setValue('group_type', nextCustomState ? '' : 'Bus');
                }}
                className="text-[10px] text-amber-600 hover:underline font-bold"
              >
                {isCustomCategory
                  ? 'Pilih Opsi Standar'
                  : '+ Buat Kategori Baru'}
              </button>
            </div>

            {isCustomCategory ? (
              <Input
                placeholder="Misal: VIP Lounge, Ziarah Taif"
                error={errors.group_type}
                {...register('group_type')}
              />
            ) : (
              <Select
                options={categoryOptions}
                error={errors.group_type}
                {...register('group_type')}
              />
            )}
          </div>

          {/* 3. Input Nama & Kapasitas (Placeholder & Label Menyesuaikan Kategori) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label={`Langkah 2: ${currentConfig.nameLabel}`}
                required
                placeholder={currentConfig.namePlaceholder}
                error={errors.name}
                {...register('name')}
              />
            </div>

            <div>
              <Input
                label="Kapasitas (Pax)"
                type="number"
                required
                isNumericOnly
                error={errors.capacity}
                {...register('capacity', { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* 4. Catatan Tambahan (Placeholder Menyesuaikan Kategori) */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-700">
              Catatan Operasional
            </label>
            <textarea
              {...register('notes')}
              placeholder={currentConfig.notesPlaceholder}
              rows={2}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-900 transition-colors bg-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={formMutation.isPending}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {formMutation.isPending ? (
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
