'use client';

import { Building2, MapPin, UserCheck, Users } from 'lucide-react';

export type ScheduleDetailTabType =
  'JAMAAH' | 'GROUPS' | 'ITINERARY' | 'HOTEL_FLIGHT';

interface DetailTabNavProps {
  activeTab: ScheduleDetailTabType;
  onTabChange: (tab: ScheduleDetailTabType) => void;
  bookedCount: number;
}

export function DetailTabNav({
  activeTab,
  onTabChange,
  bookedCount,
}: DetailTabNavProps) {
  const tabs = [
    { id: 'JAMAAH', label: `Manifest Jamaah (${bookedCount})`, icon: Users },
    { id: 'GROUPS', label: 'Pembagian Grup & Bus', icon: UserCheck },
    { id: 'ITINERARY', label: 'Rangkaian Itinerary', icon: MapPin },
    { id: 'HOTEL_FLIGHT', label: 'Hotel & Maskapai', icon: Building2 },
  ] as const;

  return (
    <div className="flex items-center gap-2 border-b border-slate-100 px-6 pt-4 overflow-x-auto">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id as ScheduleDetailTabType)}
            className={`flex items-center gap-2 pb-3.5 px-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              isActive
                ? 'border-amber-500 text-amber-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
