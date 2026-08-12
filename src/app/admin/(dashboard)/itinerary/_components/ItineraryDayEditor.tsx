'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2 } from 'lucide-react';

export interface ItineraryDay {
  day_number: number;
  title: string;
  description: string;
  location: string;
}

interface ItineraryDayEditorProps {
  days: ItineraryDay[];
  onChange: (days: ItineraryDay[]) => void;
}

export default function ItineraryDayEditor({
  days,
  onChange,
}: ItineraryDayEditorProps) {
  const addDay = () => {
    onChange([
      ...days,
      {
        day_number: days.length + 1,
        title: '',
        description: '',
        location: 'Mekkah',
      },
    ]);
  };

  const removeDay = (idx: number) => {
    const filtered = days
      .filter((_, i: number) => i !== idx)
      .map((day: ItineraryDay, i: number) => ({ ...day, day_number: i + 1 }));
    onChange(filtered);
  };

  const updateDay = (
    idx: number,
    field: keyof ItineraryDay,
    value: string | number
  ) => {
    const updated = [...days];
    updated[idx] = { ...updated[idx], [field]: value };
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {days.map((day: ItineraryDay, idx: number) => (
        <div
          key={idx}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
        >
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <span className="font-bold text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Hari Ke-{day.day_number}
            </span>
            {days.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeDay(idx)}
                className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Judul Kegiatan
              </label>
              <Input
                type="text"
                value={day.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  updateDay(idx, 'title', e.target.value)
                }
                placeholder="Ziarah Raudhah & Masjid Nabawi"
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Lokasi Utama
              </label>
              <Input
                type="text"
                value={day.location}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  updateDay(idx, 'location', e.target.value)
                }
                placeholder="Madinah Al-Munawwarah"
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-slate-700 mb-1">
              Rincian Deskripsi Kegiatan
            </label>
            <Textarea
              rows={2}
              value={day.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                updateDay(idx, 'description', e.target.value)
              }
              className="text-xs resize-none"
            />
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={addDay}
        className="w-full border-2 border-dashed border-slate-300 hover:border-amber-500 text-xs font-bold text-slate-600 hover:text-amber-600 gap-2 h-11 rounded-2xl"
      >
        <Plus className="h-4 w-4" /> Tambah Hari Selanjutnya
      </Button>
    </div>
  );
}
