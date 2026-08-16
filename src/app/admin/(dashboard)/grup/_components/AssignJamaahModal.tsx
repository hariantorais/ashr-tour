'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Search, UserCheck, UserPlus, X } from 'lucide-react';
import { useState } from 'react';

import {
  assignJamaahToGroupAction,
  type GroupDetailItem,
} from '@/app/admin/(dashboard)/grup/_lib/group.actions';
import { type JamaahDetailItem } from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';
import { useToast } from '@/hooks/use-toast';

interface AssignJamaahModalProps {
  isOpen: boolean;
  group: GroupDetailItem | null;
  availableJamaah: JamaahDetailItem[];
  onClose: () => void;
}

export default function AssignJamaahModal({
  isOpen,
  group,
  availableJamaah,
  onClose,
}: AssignJamaahModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [selectedJamaahIds, setSelectedJamaahIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const assignMutation = useMutation({
    mutationFn: async (jamaahIds: string[]) => {
      if (!group) throw new Error('Target grup tidak ditemukan');
      const res = await assignJamaahToGroupAction({
        group_id: group.id,
        jamaah_ids: jamaahIds,
      });
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (res) => {
      setSelectedJamaahIds([]);
      setSearchQuery('');
      toast({ title: 'Berhasil', description: res.message });
      queryClient.invalidateQueries({ queryKey: ['admin-groups-list'] });
      onClose();
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  if (!isOpen || !group) return null;

  const existingMemberJamaahIds = new Set(
    (group.group_members || []).map((m) => m.jamaah_id)
  );

  // 🔑 FIX UTAMA: Jamaah harus berelasi dengan schedule_id grup ini & belum masuk grup ini
  const filteredScheduleJamaah = availableJamaah.filter((j) => {
    const isMemberOfSchedule = j.schedule_id === group.schedule_id; // Filter By Schedule Paket
    const isAlreadyInGroup = existingMemberJamaahIds.has(j.id);
    const matchesSearch =
      j.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (j.nik && j.nik.includes(searchQuery));

    return isMemberOfSchedule && !isAlreadyInGroup && matchesSearch;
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

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl border border-slate-100 flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Tambah Jamaah ke {group.group_name}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Menampilkan jamaah terdaftar pada paket ini yang belum masuk grup.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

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
              Tidak ada jamaah pada paket keberangkatan ini yang bisa
              ditambahkan.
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
              onClick={onClose}
              disabled={assignMutation.isPending}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => assignMutation.mutate(selectedJamaahIds)}
              disabled={
                assignMutation.isPending || selectedJamaahIds.length === 0
              }
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assignMutation.isPending ? (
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
