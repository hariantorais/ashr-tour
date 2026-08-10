'use client';

import { PackageItem } from '@/components/admin/paket/PackageTable';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { type ScheduleFormValues } from '@/schemas';
import { Calendar, DollarSign, Loader2, Users, X } from 'lucide-react';
import { useState } from 'react';

export interface ScheduleItem {
  id: string;
  package_id: string;
  departure_date: string;
  return_date: string;
  quota: number;
  remaining_quota: number;
  price_quad: number;
  price_triple: number | null;
  price_double: number | null;
  created_at?: string;
  updated_at?: string;
  packages?: {
    id: string;
    title: string;
    category: string;
    duration_days: number;
  };
}

interface ScheduleFormModalProps {
  isOpen: boolean;
  initialData?: ScheduleItem | null;
  packageOptions: PackageItem[];
  onClose: () => void;
  onSubmit: (
    values: ScheduleFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export default function ScheduleFormModal({
  isOpen,
  initialData,
  packageOptions,
  onClose,
  onSubmit,
}: ScheduleFormModalProps) {
  // Inisialisasi state murni dari initialData
  const [formData, setFormData] = useState<ScheduleFormValues>(() => {
    const initialQuota = Number(initialData?.quota) || 45;
    const initialRemaining =
      initialData?.remaining_quota !== undefined
        ? Number(initialData.remaining_quota)
        : initialQuota;

    return {
      id: initialData?.id ? String(initialData.id) : undefined,
      package_id: initialData?.package_id ? String(initialData.package_id) : '',
      departure_date: initialData?.departure_date
        ? initialData.departure_date.split('T')[0]
        : '',
      return_date: initialData?.return_date
        ? initialData.return_date.split('T')[0]
        : '',
      quota: initialQuota,
      remaining_quota: initialRemaining,
      price_quad: Number(initialData?.price_quad) || 25000000,
      price_triple: initialData?.price_triple
        ? Number(initialData.price_triple)
        : undefined,
      price_double: initialData?.price_double
        ? Number(initialData.price_double)
        : undefined,
    };
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Kalkulasi sisa kuota otomatis ketika Total Kuota diubah
  const handleQuotaChange = (newQuota: number) => {
    setFormData((prev: ScheduleFormValues) => {
      // Hitung jamaah terdaftar yang ada (jika mode edit)
      const bookedCount = prev.id
        ? Math.max(0, prev.quota - prev.remaining_quota)
        : 0;
      const newRemaining = Math.max(0, newQuota - bookedCount);

      return {
        ...prev,
        quota: newQuota,
        remaining_quota: newRemaining,
      };
    });
  };

  const handlePackageChange = (packageId: string) => {
    const selectedPkg = packageOptions.find(
      (p) => String(p.id) === String(packageId)
    );
    setFormData((prev: ScheduleFormValues) => {
      const next: ScheduleFormValues = {
        ...prev,
        package_id: packageId,
        price_quad: selectedPkg?.base_price
          ? Number(selectedPkg.base_price)
          : prev.price_quad,
      };
      if (selectedPkg && prev.departure_date) {
        const depDate = new Date(prev.departure_date);
        depDate.setDate(
          depDate.getDate() + Number(selectedPkg.duration_days || 9)
        );
        next.return_date = depDate.toISOString().split('T')[0];
      }
      return next;
    });
  };

  const handleDepartureChange = (dateStr: string) => {
    const selectedPkg = packageOptions.find(
      (p) => String(p.id) === String(formData.package_id)
    );
    setFormData((prev: ScheduleFormValues) => {
      const next: ScheduleFormValues = { ...prev, departure_date: dateStr };
      if (selectedPkg && dateStr) {
        const depDate = new Date(dateStr);
        depDate.setDate(
          depDate.getDate() + Number(selectedPkg.duration_days || 9)
        );
        next.return_date = depDate.toISOString().split('T')[0];
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await onSubmit(formData);
      if (!res.success) {
        setErrorMessage(res.message || 'Gagal menyimpan jadwal.');
      }
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {formData.id
                ? 'Edit Jadwal Keberangkatan'
                : 'Tambah Jadwal Keberangkatan'}
            </h2>
            <p className="text-xs text-slate-500">
              Atur paket, kuota, dan struktur harga kamar.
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

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Paket Umroh
            </label>
            <select
              required
              value={formData.package_id || ''}
              onChange={(e) => handlePackageChange(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 bg-white"
            >
              <option value="">-- Pilih Paket Umroh --</option>
              {packageOptions.map((pkg) => (
                <option key={pkg.id} value={String(pkg.id)}>
                  {pkg.title} ({pkg.duration_days} Hari - {pkg.category})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />{' '}
                Keberangkatan
              </label>
              <input
                type="date"
                required
                value={formData.departure_date}
                onChange={(e) => handleDepartureChange(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-900 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" /> Kepulangan
              </label>
              <input
                type="date"
                required
                value={formData.return_date}
                onChange={(e) =>
                  setFormData((prev: ScheduleFormValues) => ({
                    ...prev,
                    return_date: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-900 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" /> Total Kuota
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.quota}
                onChange={(e) => handleQuotaChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 text-slate-900 font-medium bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sisa Kuota (Otomatis)
              </label>
              <input
                type="number"
                readOnly
                disabled
                value={formData.remaining_quota}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-500 font-bold bg-slate-100 cursor-not-allowed select-none"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5 text-amber-500" /> Harga Per
              Tipe Kamar (IDR)
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <CurrencyInput
                label="Quad (4 Bed)"
                required
                value={formData.price_quad}
                onChange={(val) =>
                  setFormData((prev: ScheduleFormValues) => ({
                    ...prev,
                    price_quad: val,
                  }))
                }
              />
              <CurrencyInput
                label="Triple (3 Bed)"
                value={formData.price_triple ?? 0}
                onChange={(val) =>
                  setFormData((prev: ScheduleFormValues) => ({
                    ...prev,
                    price_triple: val || undefined,
                  }))
                }
              />
              <CurrencyInput
                label="Double (2 Bed)"
                value={formData.price_double ?? 0}
                onChange={(val) =>
                  setFormData((prev: ScheduleFormValues) => ({
                    ...prev,
                    price_double: val || undefined,
                  }))
                }
              />
            </div>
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
              Simpan Jadwal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
