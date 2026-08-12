'use client';

import { Plus, UserCheck } from 'lucide-react';

export function GroupsTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            Pengelompokan Rombongan & Bus
          </h3>
          <p className="text-xs text-slate-500">
            Atur pembagian Regu / Rombongan / Bus untuk jamaah di jadwal ini.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Buat Grup Baru
        </button>
      </div>

      <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
        <UserCheck className="h-8 w-8 text-slate-300 mx-auto" />
        <p className="text-xs font-extrabold text-slate-700">
          Pembagian Rombongan & Tour Leader
        </p>
        <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
          Kelola pembagian nomor bus dan penunjukan Muthawwif / Tour Leader per
          rombongan.
        </p>
      </div>
    </div>
  );
}
