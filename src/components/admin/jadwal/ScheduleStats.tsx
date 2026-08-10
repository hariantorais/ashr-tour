'use client';

import { Calendar, CheckCircle2, Percent, Users } from 'lucide-react';
import { ScheduleItem } from './ScheduleFormModal';

interface ScheduleStatsProps {
  data: ScheduleItem[];
}

export default function ScheduleStats({ data }: ScheduleStatsProps) {
  const today = new Date().toISOString().split('T')[0];

  // 1. Total Jadwal Mendatang
  const upcomingSchedules = data.filter(
    (s) => s.departure_date >= today
  ).length;

  // 2. Kalkulasi Total Kuota & Terisi
  const totalQuota = data.reduce((acc, curr) => acc + (curr.quota || 0), 0);
  const totalRemaining = data.reduce(
    (acc, curr) => acc + (curr.remaining_quota || 0),
    0
  );
  const totalBooked = Math.max(0, totalQuota - totalRemaining);

  // 3. Persentase Okupansi
  const occupancyRate =
    totalQuota > 0 ? Math.round((totalBooked / totalQuota) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <Calendar className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Jadwal Mendatang
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {upcomingSchedules} Jadwal
          </h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Total Jamaah Terdaftar
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {totalBooked}{' '}
            <span className="text-xs text-slate-400 font-normal">
              / {totalQuota}
            </span>
          </h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <Percent className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Tingkat Okupansi
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {occupancyRate}%
          </h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Sisa Kuota Tersedia
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {totalRemaining} Seats
          </h3>
        </div>
      </div>
    </div>
  );
}
