'use client';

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
      .filter((_, i) => i !== idx)
      .map((day, i) => ({ ...day, day_number: i + 1 }));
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
      {days.map((day, idx) => (
        <div
          key={idx}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
        >
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <span className="font-bold text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Hari Ke-{day.day_number}
            </span>
            {days.length > 1 && (
              <button
                onClick={() => removeDay(idx)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Judul Kegiatan
              </label>
              <input
                type="text"
                value={day.title}
                onChange={(e) => updateDay(idx, 'title', e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                placeholder="Ziarah Raudhah & Masjid Nabawi"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Lokasi Utama
              </label>
              <input
                type="text"
                value={day.location}
                onChange={(e) => updateDay(idx, 'location', e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                placeholder="Madinah Al-Munawwarah"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-slate-700 mb-1">
              Rincian Deskripsi Kegiatan
            </label>
            <textarea
              rows={2}
              value={day.description}
              onChange={(e) => updateDay(idx, 'description', e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      ))}

      <button
        onClick={addDay}
        className="w-full border-2 border-dashed border-slate-300 hover:border-amber-500 p-3 rounded-2xl text-xs font-bold text-slate-600 hover:text-amber-600 flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <Plus className="h-4 w-4" /> Tambah Hari Selanjutnya
      </button>
    </div>
  );
}
