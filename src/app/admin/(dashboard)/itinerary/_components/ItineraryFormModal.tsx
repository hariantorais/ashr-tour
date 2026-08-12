'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { type ItineraryFormValues } from '@/schemas';
import { Calendar, FileText, Loader2, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';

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
  selectedDayNumber: number;
  maxDays: number;
  isDayLocked?: boolean;
  existingFilledDays?: number[];
  onClose: () => void;
  onSubmit: (
    values: ItineraryFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export default function ItineraryFormModal({
  isOpen,
  scheduleId,
  initialData,
  selectedDayNumber,
  maxDays,
  isDayLocked = false,
  existingFilledDays = [],
  onClose,
  onSubmit,
}: ItineraryFormModalProps) {
  const isEditing = Boolean(initialData?.id);
  const shouldLockDay = isEditing || isDayLocked;

  // Daftar hari yang BELUM diisi
  const availableUnfilledDays = useMemo(() => {
    const filledSet = new Set<number>(existingFilledDays);
    const options: number[] = [];

    for (let d = 1; d <= maxDays; d++) {
      if (!filledSet.has(d) || d === selectedDayNumber) {
        options.push(d);
      }
    }
    return options.sort((a, b) => a - b);
  }, [maxDays, existingFilledDays, selectedDayNumber]);

  // Garansi angka terdaftar
  const validInitialDay = useMemo(() => {
    if (initialData?.day_number) return initialData.day_number;
    if (availableUnfilledDays.includes(selectedDayNumber))
      return selectedDayNumber;
    return availableUnfilledDays.length > 0 ? availableUnfilledDays[0] : 1;
  }, [initialData, selectedDayNumber, availableUnfilledDays]);

  const [selectedDayStr, setSelectedDayStr] = useState<string>(
    String(validInitialDay)
  );
  const [title, setTitle] = useState<string>(initialData?.title || '');
  const [description, setDescription] = useState<string>(
    initialData?.description || ''
  );
  const [location, setLocation] = useState<string>(initialData?.location || '');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const payloadValues: ItineraryFormValues = {
      id: initialData?.id ? String(initialData.id) : undefined,
      schedule_id: scheduleId,
      day_number: Number(selectedDayStr),
      title,
      description,
      location,
    };

    try {
      const res = await onSubmit(payloadValues);
      if (!res.success) {
        setErrorMessage(res.message || 'Gagal menyimpan itinerary.');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Terjadi kesalahan sistem.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900">
            {isEditing
              ? `Edit Activity - Hari Ke-${selectedDayStr}`
              : `Tambah Activity - Hari Ke-${selectedDayStr}`}
          </DialogTitle>
        </DialogHeader>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" /> Hari Ke-
              </label>

              {/* Mode Terkunci: Render Input Murni */}
              {shouldLockDay ? (
                <Input
                  type="text"
                  readOnly
                  disabled
                  value={`Hari Ke-${selectedDayStr}`}
                  className="h-9 text-xs font-bold bg-slate-100 text-slate-600 cursor-not-allowed border-slate-200"
                />
              ) : (
                /* Mode Bebas Pilih: Render Select Murni */
                <Select
                  value={selectedDayStr}
                  onValueChange={(val: string | null) => {
                    if (val) {
                      setSelectedDayStr(val);
                    }
                  }}
                >
                  <SelectTrigger className="h-9 text-xs font-bold bg-white border-amber-300">
                    <SelectValue>{`Hari Ke-${selectedDayStr}`}</SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    {availableUnfilledDays.length === 0 ? (
                      <div className="p-2 text-xs text-slate-400 italic text-center">
                        Semua hari sudah terisi
                      </div>
                    ) : (
                      availableUnfilledDays.map((d: number) => (
                        <SelectItem
                          key={String(d)}
                          value={String(d)}
                          className="text-xs font-bold"
                        >
                          Hari Ke-{d}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" /> Lokasi / Hotel
              </label>
              <Input
                type="text"
                placeholder="Contoh: Hotel Makkah / Jabal Uhud"
                value={location}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setLocation(e.target.value)
                }
                className="h-9 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Kegiatan
            </label>
            <Input
              type="text"
              required
              placeholder="Contoh: Ziarah Kota Madinah & Masjid Quba"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              className="h-9 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-400" /> Rincian /
              Deskripsi Kegiatan
            </label>
            <Textarea
              rows={4}
              required
              placeholder="Jelaskan jadwal kegiatan jam demi jam atau instruksi khusus untuk jamaah..."
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              className="text-xs font-medium resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="text-xs font-bold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs gap-2"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEditing ? 'Simpan Perubahan' : 'Tambah Activity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
