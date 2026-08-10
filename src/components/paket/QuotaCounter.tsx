'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

interface QuotaCounterProps {
  scheduleId: string;
  initialQuota: number;
  initialRemaining: number;
}

export default function QuotaCounter({
  scheduleId,
  initialQuota,
  initialRemaining,
}: QuotaCounterProps) {
  const [remaining, setRemaining] = useState(initialRemaining);
  const supabase = createClient();

  useEffect(() => {
    // Subscribe ke Supabase Realtime
    const channel = supabase
      .channel(`quota-${scheduleId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'schedules',
          filter: `id=eq.${scheduleId}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new.remaining_quota === 'number') {
            setRemaining(payload.new.remaining_quota);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [scheduleId, supabase]);

  const percentage = Math.round(
    ((initialQuota - remaining) / initialQuota) * 100
  );

  return (
    <div className="space-y-2 bg-offwhite p-4 rounded-xl border border-gray-200">
      <div className="flex justify-between items-center text-sm">
        <span className="font-semibold text-secondary">Sisa Kuota Kursi</span>
        <span
          className={`font-bold ${remaining <= 5 ? 'text-red-600' : 'text-green-600'}`}
        >
          {remaining} dari {initialQuota} Kursi
        </span>
      </div>

      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            remaining <= 5 ? 'bg-red-500' : 'bg-primary'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 text-right">Terisi {percentage}%</p>
    </div>
  );
}
