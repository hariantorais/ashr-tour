'use client';

import { Layers } from 'lucide-react';

interface GroupTabNavigationProps {
  activeTab: string;
  categories: { key: string; label: string; count: number }[];
  onTabChange: (tab: string) => void;
}

export default function GroupTabNavigation({
  activeTab,
  categories,
  onTabChange,
}: GroupTabNavigationProps) {
  if (categories.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl w-fit border border-slate-200/60 overflow-x-auto">
      {categories.map((cat) => {
        const isActive = activeTab.toLowerCase() === cat.key.toLowerCase();

        return (
          <button
            key={cat.key}
            type="button"
            onClick={() => onTabChange(cat.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap capitalize ${
              isActive
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-amber-500" />
            {cat.label} ({cat.count})
          </button>
        );
      })}
    </div>
  );
}
