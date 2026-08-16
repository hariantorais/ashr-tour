'use client';

import { type JamaahDetailItem } from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';
import {
  assignJamaahToGroupAction,
  type GroupDetailItem,
} from '@/lib/actions/group.actions';
import { Loader2, Search, UserCheck, UserPlus, X } from 'lucide-react';
import { useState } from 'react';

interface AssignJamaahModalProps {
  isOpen: boolean;
  group: GroupDetailItem | null;
  availableJamaah: JamaahDetailItem[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function AssignJamaahModal({
  isOpen,
  group,
  availableJamaah,
  onClose,
  onSuccess,
}: AssignJamaahModalProps) {
  const [selectedJamaahIds, setSelectedJamaahIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !group) return null;

  const existingMemberJamaahIds = new Set(
    (group.group_members || []).map((m) => m.jamaah_id)
  );

  // Akses schedule_id atau relasi schedules secara type-safe tanpa 'as Record<...>'
  const filteredScheduleJamaah = availableJamaah.filter((j) => {
    // 1. Ekstraksi schedule_id jika ada di level root
    const rawJamaah = j as unknown as {
      schedule_id?: string | null;
      schedules?: { id?: string } | null;
    };

    const jamaahScheduleId =
      rawJamaah.schedule_id || rawJamaah.schedules?.id || null;

    const isRegisteredInSchedule =
      jamaahScheduleId === null || jamaahScheduleId === group.schedule_id;
    const isAlreadyInGroup = existingMemberJamaahIds.has(j.id);

    const matchesSearch =
      j.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (j.nik && j.nik.includes(searchQuery));

    return isRegisteredInSchedule && !isAlreadyInGroup && matchesSearch;
  });

  const handleToggleJamaah = (id: string) => {
    setSelectedJamaahIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedJamaahIds.length === filteredScheduleJamaah.length) {
      setSelectedJamaahIds([]);
    } else {
      setSelectedJamaahIds(filteredScheduleJamaah.map((j) => j.id));
    }
  };

  const handleCloseModal = () => {
    setSelectedJamaahIds([]);
    setSearchQuery('');
    setGeneralError(null);
    onClose();
  };

  const handleSubmitAssign = async () => {
    if (selectedJamaahIds.length === 0) {
      setGeneralError('Pilih minimal 1 jamaah untuk dimasukkan.');
      return;
    }

    setGeneralError(null);
    setIsSubmitting(true);

    const res = await assignJamaahToGroupAction({
      group_id: group.id,
      jamaah_ids: selectedJamaahIds,
    });

    setIsSubmitting(false);

    if (res.success) {
      handleCloseModal();
      onSuccess();
    } else {
      setGeneralError(res.message || 'Gagal memasukkan jamaah ke grup.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl border border-slate-100 flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Tambah Jamaah ke {group.group_name}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Menampilkan jamaah terdaftar pada jadwal ini.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {generalError && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium flex-shrink-0">
            {generalError}
          </div>
        )}

        <div className="relative flex-shrink-0">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama jamaah atau NIK..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
          />
        </div>

        {filteredScheduleJamaah.length > 0 && (
          <div className="flex items-center justify-between px-1 flex-shrink-0">
            <span className="text-[11px] text-slate-500 font-bold">
              Tersedia: {filteredScheduleJamaah.length} Jamaah
            </span>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-xs text-amber-600 hover:text-amber-700 font-bold transition-all cursor-pointer"
            >
              {selectedJamaahIds.length === filteredScheduleJamaah.length
                ? 'Batal Pilih Semua'
                : 'Pilih Semua'}
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[200px]">
          {filteredScheduleJamaah.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400 italic">
              Tidak ada jamaah terdaftar di jadwal ini yang belum masuk grup.
            </div>
          ) : (
            filteredScheduleJamaah.map((j) => {
              const isSelected = selectedJamaahIds.includes(j.id);
              return (
                <div
                  key={j.id}
                  onClick={() => handleToggleJamaah(j.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-50/60 border-amber-300 shadow-2xs'
                      : 'bg-white border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-slate-900">
                      {j.full_name}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Gender: {j.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </div>
                  </div>

                  <div
                    className={`p-1.5 rounded-lg transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isSelected ? (
                      <UserCheck className="h-4 w-4" />
                    ) : (
                      <UserPlus className="h-4 w-4" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 flex-shrink-0">
          <div className="text-xs font-bold text-slate-700">
            Terpilih:{' '}
            <span className="text-amber-600">{selectedJamaahIds.length}</span>{' '}
            Jamaah
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmitAssign}
              disabled={isSubmitting || selectedJamaahIds.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Masukkan ke Grup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
