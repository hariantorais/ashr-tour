'use client';

import {
  type PackageItem,
  upsertPackageAction,
} from '@/app/admin/(dashboard)/paket/_lib/package.actions';
import { type PackageFormValues } from '@/app/admin/(dashboard)/paket/_lib/package.schema';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, PackagePlus, X } from 'lucide-react';
import { useState } from 'react';

interface PackageFormModalProps {
  isOpen: boolean;
  initialData?: PackageItem | null;
  onClose: () => void;
}

const CATEGORY_OPTIONS = [
  { value: 'Reguler', label: 'Umrah Reguler' },
  { value: 'VIP / Plus', label: 'Umrah VIP / Plus' },
  { value: 'Ramadhan', label: 'Umrah Ramadhan' },
  { value: 'Hemat', label: 'Umrah Hemat / Promo' },
];

export default function PackageFormModal({
  isOpen,
  initialData,
  onClose,
}: PackageFormModalProps) {
  const formKey = isOpen
    ? initialData
      ? `edit-${initialData.id}`
      : 'new-package'
    : 'closed';

  return (
    <PackageFormModalContent
      key={formKey}
      isOpen={isOpen}
      initialData={initialData}
      onClose={onClose}
    />
  );
}

function PackageFormModalContent({
  isOpen,
  initialData,
  onClose,
}: PackageFormModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [formData, setFormData] = useState<PackageFormValues>(() => {
    if (initialData) {
      return {
        id: initialData.id,
        title: initialData.title,
        category: initialData.category,
        duration_days: initialData.duration_days,
        base_price: initialData.base_price,
        description: initialData.description || '',
      };
    }
    return {
      title: '',
      category: 'Reguler',
      duration_days: 9,
      base_price: 25000000,
      description: '',
    };
  });

  const [errors, setErrors] = useState<Record<string, string[] | undefined>>(
    {}
  );
  const [generalError, setGeneralError] = useState<string | null>(null);

  const upsertMutation = useMutation({
    mutationFn: (payload: PackageFormValues) => upsertPackageAction(payload),
    onSuccess: (res) => {
      if (res.success && res.data) {
        toast({
          title: 'Berhasil Disimpan',
          description: formData.id
            ? 'Paket umrah berhasil diperbarui.'
            : 'Paket umrah baru berhasil dibuat.',
        });
        queryClient.invalidateQueries({ queryKey: ['packages'] });
        onClose();
      } else {
        if (res.errors) setErrors(res.errors);
        const errMsg = res.message || 'Gagal menyimpan data paket.';
        setGeneralError(errMsg);
        toast({
          title: 'Gagal Menyimpan',
          description: errMsg,
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      const errMsg = err.message || 'Terjadi kesalahan sistem.';
      setGeneralError(errMsg);
      toast({
        title: 'Error Server',
        description: errMsg,
        variant: 'destructive',
      });
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);
    upsertMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <PackagePlus className="h-5 w-5 text-amber-500" />
            <h3 className="font-extrabold text-slate-900 text-base">
              {initialData ? 'Edit Paket Umrah' : 'Buat Paket Umrah Baru'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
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

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Nama Paket */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-700">
              Nama Paket <span className="text-rose-500">*</span>
            </label>
            <Input
              placeholder="Contoh: Umrah VIP Awal Tahun 2026"
              value={formData.title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              className="h-9 text-xs"
              required
            />
            {errors.title?.[0] && (
              <p className="text-[10px] text-rose-500 font-medium">
                {errors.title[0]}
              </p>
            )}
          </div>

          {/* Kategori Paket (Select Shadcn) */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-700">
              Kategori Paket <span className="text-rose-500">*</span>
            </label>
            <Select
              value={formData.category}
              onValueChange={(val) =>
                setFormData((prev) => ({ ...prev, category: val ?? 'Reguler' }))
              }
            >
              <SelectTrigger className="h-9 text-xs w-full">
                <SelectValue placeholder="Pilih Kategori" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category?.[0] && (
              <p className="text-[10px] text-rose-500 font-medium">
                {errors.category[0]}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Durasi */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Durasi (Hari) <span className="text-rose-500">*</span>
              </label>
              <Input
                type="number"
                value={formData.duration_days}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev) => ({
                    ...prev,
                    duration_days: Number(e.target.value),
                  }))
                }
                className="h-9 text-xs"
                required
              />
              {errors.duration_days?.[0] && (
                <p className="text-[10px] text-rose-500 font-medium">
                  {errors.duration_days[0]}
                </p>
              )}
            </div>

            {/* Harga Dasar */}
            <div className="space-y-1">
              <CurrencyInput
                label="Harga Dasar"
                value={formData.base_price}
                onChange={(val: number) =>
                  setFormData((prev) => ({
                    ...prev,
                    base_price: val,
                  }))
                }
                error={errors.base_price?.[0]}
                required
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-700">
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Catatan keunggulan paket..."
              value={formData.description || ''}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-amber-500 transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={upsertMutation.isPending}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={upsertMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {upsertMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PackagePlus className="h-4 w-4" />
              )}
              {initialData ? 'Simpan Perubahan' : 'Buat Paket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
