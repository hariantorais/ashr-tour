'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { AlertCircle, CalendarCheck, Users } from 'lucide-react';

interface ScheduleStatsProps {
  data: ScheduleWithPackage[];
}

export default function ScheduleStats({ data }: ScheduleStatsProps) {
  const totalSchedules = data.length;
  const totalQuota = data.reduce((acc, curr) => acc + curr.quota, 0);
  const totalBooked = data.reduce(
    (acc, curr) => acc + (curr.quota - curr.remaining_quota),
    0
  );
  const fullSchedules = data.filter((item) => item.remaining_quota <= 0).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-3">
        <div className="p-2.5 bg-amber-50 rounded-xl text-amber-500">
          <CalendarCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Jadwal Keberangkatan
          </p>
          <p className="text-lg font-black text-slate-900">{totalSchedules}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-3">
        <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-500">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Terisi / Kuota
          </p>
          <p className="text-lg font-black text-slate-900">
            {totalBooked}{' '}
            <span className="text-xs text-slate-400 font-semibold">
              / {totalQuota} Jamaah
            </span>
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-3">
        <div className="p-2.5 bg-rose-50 rounded-xl text-rose-500">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Jadwal Kuota Penuh
          </p>
          <p className="text-lg font-black text-slate-900">{fullSchedules}</p>
        </div>
      </div>
    </div>
  );
}
