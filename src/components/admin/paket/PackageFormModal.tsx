'use client';

import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { PackageFormValues } from '@/schemas/package.schema';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { PackageItem } from './PackageTable';

interface SubmitResult {
  success: boolean;
  message?: string;
}

interface PackageFormModalProps {
  isOpen: boolean;
  initialData?: PackageItem | null;
  onClose: () => void;
  onSubmit: (values: PackageFormValues) => Promise<SubmitResult>;
}

export default function PackageFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}: PackageFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Inisialisasi state langsung dari props saat dipanggil
  const [formData, setFormData] = useState<PackageFormValues>(() => ({
    id: initialData?.id ? initialData.id : undefined, // 👈 Dipastikan string UUID murni atau undefined
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    category: initialData?.category || 'Reguler',
    duration_days: Number(initialData?.duration_days) || 9,
    base_price: Number(initialData?.base_price) || 25000000,
    description: initialData?.description || '',
    ebrochure_url: initialData?.ebrochure_url || '',
  }));

  const handleTitleChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    setFormData((prev) => ({ ...prev, title: val, slug }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // 🎯 SANITASI DATA: Paksa konversi ke Number murni & ganti string kosong dengan null
      const cleanPayload: PackageFormValues = {
        ...formData,
        duration_days: Number(formData.duration_days) || 1,
        base_price:
          typeof formData.base_price === 'number'
            ? formData.base_price
            : Number(String(formData.base_price).replace(/[^0-9]/g, '')) || 0,
        ebrochure_url: formData.ebrochure_url?.trim()
          ? formData.ebrochure_url.trim()
          : null,
        description: formData.description?.trim()
          ? formData.description.trim()
          : null,
      };

      const result = await onSubmit(cleanPayload);

      if (!result.success) {
        setErrorMessage(result.message || 'Gagal menyimpan data paket.');
      }
    } catch (err: unknown) {
      console.error('Submit Exception:', err);
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Terjadi kesalahan sistem yang tidak diketahui.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            {initialData ? 'Edit Paket Umroh' : 'Tambah Paket Umroh Baru'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-xl flex items-start gap-2.5 text-red-700 text-xs font-semibold">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span className="leading-tight">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">
              Judul Paket
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                handleTitleChange(e.target.value)
              }
              placeholder="Paket Umroh Reguler VIP 9 Hari"
              className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Slug (Auto)
              </label>
              <input
                type="text"
                readOnly
                value={formData.slug}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Kategori
              </label>
              <select
                value={formData.category}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-white"
              >
                <option value="Reguler">Reguler</option>
                <option value="VIP">VIP</option>
                <option value="Haji Plus">Haji Plus</option>
                <option value="Ramadhan">Ramadhan</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Durasi (Hari)
              </label>
              <input
                type="number"
                required
                min={1}
                value={formData.duration_days}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({
                    ...formData,
                    duration_days: Number(e.target.value),
                  })
                }
                className="w-full p-2.5 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <CurrencyInput
                label="Harga Dasar (Rp)"
                value={formData.base_price}
                onChange={(numValue: number) =>
                  setFormData((prev) => ({ ...prev, base_price: numValue }))
                }
                placeholder="25.000.000"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">
              URL E-Brochure PDF (Opsional)
            </label>
            <input
              type="url"
              placeholder="https://domain.com/ebrochure.pdf"
              value={formData.ebrochure_url || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, ebrochure_url: e.target.value })
              }
              className="w-full p-2.5 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">
              Deskripsi Ringkas
            </label>
            <textarea
              rows={3}
              value={formData.description || ''}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full p-2.5 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {initialData ? 'Simpan Perubahan' : 'Buat Paket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
