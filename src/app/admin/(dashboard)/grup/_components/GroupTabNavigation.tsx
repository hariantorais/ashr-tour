'use client';

import { Bus, Home, Users, UtensilsCrossed } from 'lucide-react';

export type GroupTabCategory = 'bus' | 'room' | 'bimbingan' | 'other';

interface GroupTabNavigationProps {
  activeTab: GroupTabCategory;
  busCount: number;
  roomCount: number;
  bimbinganCount: number;
  otherCount: number;
  onTabChange: (tab: GroupTabCategory) => void;
}

export default function GroupTabNavigation({
  activeTab,
  busCount,
  roomCount,
  bimbinganCount,
  otherCount,
  onTabChange,
}: GroupTabNavigationProps) {
  return (
    <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl w-fit border border-slate-200/60 overflow-x-auto">
      <button
        type="button"
        onClick={() => onTabChange('bus')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'bus'
            ? 'bg-white text-amber-900 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Bus className="h-3.5 w-3.5 text-amber-500" />
        1. Bus Keberangkatan ({busCount})
      </button>

      <button
        type="button"
        onClick={() => onTabChange('room')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'room'
            ? 'bg-white text-indigo-900 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Home className="h-3.5 w-3.5 text-indigo-500" />
        2. Kamar Hotel ({roomCount})
      </button>

      <button
        type="button"
        onClick={() => onTabChange('bimbingan')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'bimbingan'
            ? 'bg-white text-emerald-900 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Users className="h-3.5 w-3.5 text-emerald-500" />
        3. Rombongan Bimbingan ({bimbinganCount})
      </button>

      <button
        type="button"
        onClick={() => onTabChange('other')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'other'
            ? 'bg-white text-slate-900 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <UtensilsCrossed className="h-3.5 w-3.5 text-slate-500" />
        4. Lainnya ({otherCount})
      </button>
    </div>
  );
}
