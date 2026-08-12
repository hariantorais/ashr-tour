'use client';

import { Building2, Plane } from 'lucide-react';

export function HotelFlightTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-amber-600 font-extrabold text-xs">
          <Building2 className="h-4 w-4" /> Hotel Makkah & Madinah
        </div>
        <p className="text-xs text-slate-600 leading-relaxed font-medium">
          Akomodasi hotel terikat dengan paket induk. Pengaturan spesifik
          rooming list (kamar Quad/Triple/Double) dapat disesuaikan pada
          pendaftaran jamaah.
        </p>
      </div>

      <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-blue-600 font-extrabold text-xs">
          <Plane className="h-4 w-4" /> Maskapai & Nomor Penerbangan
        </div>
        <p className="text-xs text-slate-600 leading-relaxed font-medium">
          Informasi tiket penerbangan kelompok, kode booking (PNR), serta jam
          keberangkatan/landing pesawat.
        </p>
      </div>
    </div>
  );
}
