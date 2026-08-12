'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Card, CardContent } from '@/components/ui/card';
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

  const stats = [
    {
      label: 'Total Jadwal Keberangkatan',
      value: totalSchedules,
      icon: CalendarCheck,
      color: 'text-amber-500 bg-amber-50',
    },
    {
      label: 'Total Terisi / Kuota',
      value: `${totalBooked} / ${totalQuota} Jamaah`,
      icon: Users,
      color: 'text-emerald-500 bg-emerald-50',
    },
    {
      label: 'Jadwal Kuota Penuh',
      value: fullSchedules,
      icon: AlertCircle,
      color: 'text-rose-500 bg-rose-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card key={idx} className="border-slate-100 shadow-2xs">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="text-lg font-black text-slate-900">
                  {stat.value}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
