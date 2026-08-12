'use client';

import { MapPin } from 'lucide-react';
import Link from 'next/link';

interface ItineraryTabProps {
  packageTitle?: string;
  packageId?: string;
  durationDays?: number;
}

export function ItineraryTab({
  packageTitle,
  packageId,
  durationDays,
}: ItineraryTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            Susunan Kegiatan (Hari demi Hari)
          </h3>
          <p className="text-xs text-slate-500">
            Susunan acara dari paket induk {packageTitle || '-'}.
          </p>
        </div>
        {packageId && (
          <Link
            href={`/admin/itinerary?package_id=${packageId}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Edit Master Itinerary &rarr;
          </Link>
        )}
      </div>

      <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
        <MapPin className="h-8 w-8 text-slate-300 mx-auto" />
        <p className="text-xs font-extrabold text-slate-700">
          Rangkaian {durationDays || 0} Hari Perjalanan
        </p>
        <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
          Rangkaian keberangkatan, miqot, ziarah Makkah & Madinah, hingga
          kepulangan.
        </p>
      </div>
    </div>
  );
}
