'use client';

import { Edit2, MapPin, Plus, Trash2 } from 'lucide-react';
import { ItineraryItem } from './ItineraryFormModal';

interface ItineraryTimelineProps {
  data: ItineraryItem[];
  onAddDay: () => void;
  onEdit: (item: ItineraryItem) => void;
  onDelete: (id: string) => void;
}

export default function ItineraryTimeline({
  data,
  onAddDay,
  onEdit,
  onDelete,
}: ItineraryTimelineProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-xs text-slate-400 text-xs space-y-3">
        <p>Belum ada rincian kegiatan harian untuk jadwal keberangkatan ini.</p>
        <button
          onClick={onAddDay}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-600 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Hari Pertama
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Rundown Perjalanan ({data.length} Hari)
        </h3>
        <button
          onClick={onAddDay}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Tambah Hari Kegiatan
        </button>
      </div>

      <div className="relative border-l-2 border-amber-400/30 ml-4 pl-6 space-y-6">
        {data.map((item) => (
          <div key={item.id} className="relative group">
            {/* Timeline Dot Badge */}
            <div className="absolute -left-[35px] top-1.5 h-6 w-6 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] flex items-center justify-center ring-4 ring-white shadow-xs">
              {item.day_number}
            </div>

            {/* Card Activity */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-amber-300 transition-all flex justify-between items-start gap-4">
              <div className="space-y-1.5 grow">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                    HARI {item.day_number}
                  </span>
                  {item.location && (
                    <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-red-500" />{' '}
                      {item.location}
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onEdit(item)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                  title="Edit Hari Ini"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                  title="Hapus Hari Ini"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
