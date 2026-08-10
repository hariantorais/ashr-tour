'use client';

import { useState } from 'react';

export interface ScheduleOption {
  id: string;
  departure_date: string;
  return_date: string;
  price_quad: number;
  price_triple: number;
  price_double: number;
  remaining_quota: number;
}

interface ScheduleSelectorProps {
  schedules: ScheduleOption[];
  onSelectSchedule: (schedule: ScheduleOption) => void;
}

export default function ScheduleSelector({
  schedules,
  onSelectSchedule,
}: ScheduleSelectorProps) {
  const [selectedId, setSelectedId] = useState<string>(schedules[0]?.id || '');

  const handleSelect = (sch: ScheduleOption) => {
    setSelectedId(sch.id);
    onSelectSchedule(sch);
  };

  return (
    <div className="space-y-3 bg-offwhite p-5 rounded-2xl border border-gray-200">
      <label className="block text-sm font-bold text-secondary">
        Pilih Tanggal Keberangkatan:
      </label>

      <div className="grid grid-cols-1 gap-2">
        {schedules.map((sch) => {
          const isSelected = sch.id === selectedId;
          return (
            <button
              key={sch.id}
              type="button"
              onClick={() => handleSelect(sch)}
              className={`w-full p-3.5 rounded-xl text-left border transition-all flex justify-between items-center ${
                isSelected
                  ? 'border-primary bg-primary/10 ring-2 ring-primary text-secondary'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div>
                <p className="font-bold text-sm text-secondary">
                  {sch.departure_date} - {sch.return_date}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Mulai Rp {sch.price_quad.toLocaleString('id-ID')} (Quad)
                </p>
              </div>

              <span
                className={`text-xs font-bold px-2 py-1 rounded-md ${
                  sch.remaining_quota <= 5
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
                }`}
              >
                Sisa: {sch.remaining_quota}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
