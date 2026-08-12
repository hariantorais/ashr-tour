'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Calendar, Clock } from 'lucide-react';
import { useMemo } from 'react';

// Shadcn Imports
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface DetailOverviewCardProps {
  schedule: ScheduleWithPackage;
}

export function DetailOverviewCard({ schedule }: DetailOverviewCardProps) {
  // ✅ HOOKS DI LEVEL ATAS (TIDAK CONDITIONAL)
  const stats = useMemo(() => {
    if (!schedule) {
      return {
        totalQuota: 0,
        remainingQuota: 0,
        bookedQuota: 0,
        fillPercentage: 0,
      };
    }

    const totalQuota = schedule.quota || 0;
    const remainingQuota = Math.max(0, schedule.remaining_quota ?? 0);
    const bookedQuota = Math.max(0, totalQuota - remainingQuota);
    const rawPercentage = totalQuota > 0 ? (bookedQuota / totalQuota) * 100 : 0;
    const fillPercentage = Math.min(
      100,
      Math.max(0, Math.round(rawPercentage))
    );

    return { totalQuota, remainingQuota, bookedQuota, fillPercentage };
  }, [schedule]);

  // Format functions
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatRupiah = (val?: number | null) => {
    if (!val) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // ✅ CONDITIONAL RENDER SETELAH HOOKS
  if (!schedule) {
    return (
      <Card className="p-6">
        <p className="text-sm text-slate-500">Data jadwal tidak tersedia.</p>
      </Card>
    );
  }

  const { totalQuota, remainingQuota, bookedQuota, fillPercentage } = stats;
  const packageData = schedule.packages;

  // Tentukan warna progress kustom untuk indicator
  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-rose-500';
    if (percentage >= 70) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6 space-y-6">
        {/* Header Info Package & Schedule */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-800 hover:bg-amber-100"
              >
                {packageData?.category || 'Umrah'}
              </Badge>
              <Badge
                variant="outline"
                className="text-slate-400 font-mono text-[10px]"
              >
                ID: {schedule.id.slice(0, 8)}
              </Badge>
            </div>

            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {packageData?.title || 'Paket Umrah'}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-amber-500" />
                {formatDate(schedule.departure_date)} -{' '}
                {formatDate(schedule.return_date)}
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {packageData?.duration_days || 0} Hari Perjalanan
              </span>
            </div>
          </div>

          {/* Price Card */}
          <div className="flex flex-col items-start md:items-end gap-1 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 min-w-[180px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Harga Utama (Quad)
            </p>
            <p className="text-lg font-black text-amber-700">
              {formatRupiah(schedule.price_quad)}
            </p>
            <div className="flex gap-3 text-[11px] text-slate-600 font-medium">
              {schedule.price_triple ? (
                <span>Triple: {formatRupiah(schedule.price_triple)}</span>
              ) : null}
              {schedule.price_double ? (
                <span>Double: {formatRupiah(schedule.price_double)}</span>
              ) : null}
            </div>
          </div>
        </div>

        <Separator />

        {/* Grid Status Kuota */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Kuota */}
          <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-100">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              Total Kuota
            </p>
            <p className="text-xl font-black text-slate-900 mt-1">
              {totalQuota}{' '}
              <span className="text-sm font-medium text-slate-400">Seats</span>
            </p>
          </div>

          {/* Terisi */}
          <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-100/80">
            <p className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">
              Terisi (Pendaftar)
            </p>
            <p className="text-xl font-black text-emerald-700 mt-1">
              {bookedQuota}{' '}
              <span className="text-sm font-medium text-emerald-500">
                Jamaah
              </span>
            </p>
          </div>

          {/* Sisa Kuota */}
          <div
            className={`p-4 rounded-xl border ${
              remainingQuota <= 5
                ? 'bg-rose-50/60 border-rose-200'
                : 'bg-amber-50/60 border-amber-100/80'
            }`}
          >
            <p
              className={`text-[10px] font-extrabold uppercase tracking-wider ${
                remainingQuota <= 5 ? 'text-rose-600' : 'text-amber-600'
              }`}
            >
              Sisa Kuota Kursi
            </p>
            <p
              className={`text-xl font-black mt-1 ${
                remainingQuota <= 5 ? 'text-rose-700' : 'text-amber-700'
              }`}
            >
              {remainingQuota} <span className="text-sm font-medium">Sisa</span>
            </p>
          </div>

          {/* Persentase Keterisian */}
          <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                Keterisian
              </p>
              <span className="text-xs font-black text-slate-700">
                {fillPercentage}%
              </span>
            </div>

            {/* Base Progress Bar */}
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${getProgressColor(
                  fillPercentage
                )}`}
                style={{ width: `${fillPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
