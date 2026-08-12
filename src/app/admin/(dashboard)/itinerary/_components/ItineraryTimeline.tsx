'use client';

import { type ItineraryItem } from '@/app/admin/(dashboard)/itinerary/_lib/itinerary.actions';
import { type ScheduleItem } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Edit3, MapPin, Plus, Trash2 } from 'lucide-react';

interface ItineraryTimelineProps {
  data: ItineraryItem[];
  activeSchedule?: ScheduleItem | null;
  onAddTopHeader: () => void; // 👈 Untuk tombol "+ Activity" paling atas
  onAddForDay: (dayNumber: number) => void; // 👈 Untuk tombol "Isi Hari Ini" di slot dot
  onEdit: (item: ItineraryItem) => void;
  onDelete: (id: string) => void;
}

export function ItineraryTimeline({
  data,
  activeSchedule,
  onAddTopHeader,
  onAddForDay,
  onEdit,
  onDelete,
}: ItineraryTimelineProps) {
  const durationDays: number =
    activeSchedule?.packages?.duration_days || Math.max(data.length, 1);

  const fullDays: number[] = Array.from(
    { length: durationDays },
    (_, i: number) => i + 1
  );

  const itineraryMap = new Map<number, ItineraryItem>();
  data.forEach((item: ItineraryItem) => {
    itineraryMap.set(item.day_number, item);
  });

  return (
    <div className="space-y-3">
      {/* Header Compact */}
      <div className="flex justify-between items-center bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs">
        <span className="text-xs font-bold text-slate-800">
          Rundown Kegiatan ({data.length}/{durationDays} Hari Terisi)
        </span>
        <Button
          onClick={onAddTopHeader} // 👈 Panggil handler khusus header atas
          size="sm"
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[11px] gap-1 h-7 px-2.5 rounded-lg"
        >
          <Plus className="h-3 w-3" /> Activity
        </Button>
      </div>

      {/* Timeline Node Berangka */}
      <div className="relative border-l-2 border-amber-500/30 ml-4 pl-5 space-y-2.5 py-1">
        {fullDays.map((dayNumber: number) => {
          const item = itineraryMap.get(dayNumber);
          const hasData = Boolean(item);

          return (
            <div key={dayNumber} className="relative group">
              {/* Point Node Angka Compact */}
              <div
                className={`absolute -left-[33px] top-2.5 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all ${
                  hasData
                    ? 'bg-amber-500 border-amber-600 text-slate-950 ring-2 ring-amber-500/15 shadow-xs'
                    : 'bg-slate-100 border-slate-300 text-slate-500'
                }`}
              >
                {dayNumber}
              </div>

              <Card
                className={`transition-all rounded-xl ${
                  hasData
                    ? 'border-slate-200 bg-white shadow-xs'
                    : 'border-dashed border-slate-200 bg-slate-50/40 hover:bg-slate-50'
                }`}
              >
                <CardContent className="p-3">
                  {item ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-extrabold text-xs text-slate-900 truncate">
                          {item.title}
                        </h4>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-1.5 text-[11px] text-slate-600 hover:text-slate-900 font-bold"
                            onClick={() => onEdit(item)}
                          >
                            <Edit3 className="w-3 h-3 text-amber-600 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-rose-600 hover:bg-rose-50"
                            onClick={() => onDelete(item.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-600 whitespace-pre-line leading-relaxed line-clamp-2">
                        {item.description}
                      </p>

                      {item.location && (
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-700 pt-0.5">
                          <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between h-5">
                      <span className="text-[11px] text-slate-400 italic">
                        Belum ada rincian kegiatan
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[10px] font-bold text-amber-900 hover:bg-amber-50 gap-1 border border-amber-300/60 rounded-md"
                        onClick={() => onAddForDay(dayNumber)} // 👈 Oper dayNumber secara eksplisit
                      >
                        <Plus className="w-3 h-3 text-amber-600" />
                        Isi Hari Ini
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
