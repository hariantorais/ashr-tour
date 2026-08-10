'use client';

import { type ItineraryFormValues } from '@/schemas';
import { Calendar, FileText, Loader2, MapPin, X } from 'lucide-react';
import { useState } from 'react';

export interface ItineraryItem {
  id: string;
  schedule_id: string;
  day_number: number;
  title: string;
  description: string;
  location?: string | null;
  created_at?: string;
  updated_at?: string;
}

interface ItineraryFormModalProps {
  isOpen: boolean;
  scheduleId: string;
  initialData?: ItineraryItem | null;
  nextDayNumber: number;
  onClose: () => void;
  onSubmit: (
    values: ItineraryFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export default function ItineraryFormModal({
  isOpen,
  scheduleId,
  initialData,
  nextDayNumber,
  onClose,
  onSubmit,
}: ItineraryFormModalProps) {
  const [formData, setFormData] = useState<ItineraryFormValues>(() => ({
    id: initialData?.id ? String(initialData.id) : undefined,
    schedule_id: scheduleId,
    day_number: initialData?.day_number
      ? Number(initialData.day_number)
      : nextDayNumber,
    title: initialData?.title || '',
    description: initialData?.description || '',
    location: initialData?.location || '',
  }));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await onSubmit(formData);
      if (!res.success) {
        setErrorMessage(res.message || 'Gagal menyimpan itinerary.');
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
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {formData.id
                ? `Edit Activity - Hari ${formData.day_number}`
                : `Tambah Activity - Hari ${formData.day_number}`}
            </h2>
            <p className="text-xs text-slate-500">
              Isi rincian kegiatan dan lokasi untuk hari ini.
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
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" /> Hari Ke-
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.day_number}
                onChange={(e) =>
                  setFormData((prev: ItineraryFormValues) => ({
                    ...prev,
                    day_number: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 bg-white"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" /> Lokasi / Hotel
              </label>
              <input
                type="text"
                placeholder="Contoh: Hotel Makkah / Jabal Uhud"
                value={formData.location || ''}
                onChange={(e) =>
                  setFormData((prev: ItineraryFormValues) => ({
                    ...prev,
                    location: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Kegiatan
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Ziarah Kota Madinah & Masjid Quba"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev: ItineraryFormValues) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-400" /> Rincian /
              Deskripsi Kegiatan
            </label>
            <textarea
              rows={4}
              required
              placeholder="Jelaskan jadwal kegiatan jam demi jam atau instruksi khusus untuk jamaah..."
              value={formData.description}
              onChange={(e) =>
                setFormData((prev: ItineraryFormValues) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="w-full p-3 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 bg-white resize-none"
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
              Simpan Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
