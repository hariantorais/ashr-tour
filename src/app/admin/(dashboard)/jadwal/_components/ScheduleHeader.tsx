'use client';

import { Button } from '@/components/ui/button';
import { CalendarPlus, RefreshCw } from 'lucide-react';

interface ScheduleHeaderProps {
  onRefresh: () => void;
  isFetching: boolean;
  onCreateNew: () => void;
}

export default function ScheduleHeader({
  onRefresh,
  isFetching,
  onCreateNew,
}: ScheduleHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
      <div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight">
          Jadwal Keberangkatan
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Kelola tanggal keberangkatan, harga kamar, kuota jamaah, dan brosur
          promo.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={isFetching}
          className="h-9 w-9 bg-white"
          title="Refresh Data"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
          />
        </Button>

        <Button
          onClick={onCreateNew}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs gap-2"
        >
          <CalendarPlus className="h-4 w-4" />
          Tambah Jadwal
        </Button>
      </div>
    </div>
  );
}
