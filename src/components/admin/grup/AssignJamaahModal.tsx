'use client';

import {
  assignJamaahToGroupAction,
  type GroupDetailItem,
} from '@/lib/actions/group.actions';
import { type JamaahDetailItem } from '@/lib/actions/jamaah.actions';
import { Loader2, Search, UserPlus, X } from 'lucide-react';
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
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !group) return null;

  const handleCloseModal = () => {
    setSelectedIds([]);
    setSearch('');
    onClose();
  };

  const existingMemberJamaahIds = new Set(
    group.group_members?.map((m) => m.jamaah_id) || []
  );

  const unassignedJamaah = availableJamaah.filter(
    (j) => !existingMemberJamaahIds.has(j.id)
  );

  const filtered = unassignedJamaah.filter((j) => {
    const q = search.toLowerCase();
    return (
      j.full_name.toLowerCase().includes(q) ||
      (j.nik && j.nik.toLowerCase().includes(q))
    );
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleAssign = async () => {
    if (selectedIds.length === 0) return;

    setSubmitting(true);
    const res = await assignJamaahToGroupAction({
      group_id: group.id,
      jamaah_ids: selectedIds,
    });
    setSubmitting(false);

    if (res.success) {
      setSelectedIds([]);
      setSearch('');
      onSuccess();
      onClose();
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Masukkan Jamaah ke {group.group_name}
            </h3>
            <p className="text-xs text-slate-500">
              Pilih jamaah terdaftar untuk dimasukkan ke dalam grup ini.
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

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama atau NIK jamaah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
          />
        </div>

        <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl p-2 bg-slate-50/50">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Tidak ada jamaah yang dapat ditambahkan.
            </div>
          ) : (
            filtered.map((j) => {
              const isChecked = selectedIds.includes(j.id);
              return (
                <label
                  key={j.id}
                  className="flex items-center justify-between p-2.5 hover:bg-white rounded-lg cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleSelect(j.id)}
                      className="rounded border-slate-300 text-amber-500 focus:ring-amber-500 h-4 w-4"
                    />
                    <div>
                      <div className="font-bold text-slate-900 text-xs">
                        {j.full_name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        NIK: {j.nik || '-'} |{' '}
                        {j.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                      </div>
                    </div>
                  </div>
                </label>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500">
            Terpilih: <strong>{selectedIds.length}</strong> Jamaah
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0 || submitting}
              onClick={handleAssign}
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Tambahkan ke Grup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
