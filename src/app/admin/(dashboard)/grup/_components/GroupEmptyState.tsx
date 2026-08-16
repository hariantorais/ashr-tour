'use client';

import { Calendar, Users } from 'lucide-react';

interface GroupEmptyStateProps {
  type: 'no-schedule-selected' | 'no-groups-in-tab';
}

export default function GroupEmptyState({ type }: GroupEmptyStateProps) {
  if (type === 'no-schedule-selected') {
    return (
      <div className="bg-white p-16 text-center rounded-2xl border border-dashed border-slate-300 text-slate-500 space-y-3">
        <Calendar className="h-10 w-10 text-slate-300 mx-auto" />
        <div className="font-extrabold text-slate-800 text-base">
          Pilih Jadwal Keberangkatan
        </div>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Cari dan pilih jadwal melalui pencari pintar di atas atau sesuaikan
          filter Bulan & Tahun.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs space-y-2">
      <Users className="h-8 w-8 text-slate-300 mx-auto" />
      <div className="font-bold text-slate-700">
        Belum Ada Grup Kategori Ini
      </div>
      <p className="text-slate-400 max-w-sm mx-auto">
        Klik tombol &quot;Buat Grup Baru&quot; di atas untuk menambahkan item di
        kategori ini.
      </p>
    </div>
  );
}
