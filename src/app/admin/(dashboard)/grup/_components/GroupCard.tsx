'use client';

import {
  type GroupDetailItem,
  type GroupMemberWithJamaah,
} from '@/app/admin/(dashboard)/grup/_lib/group.actions';
import {
  Bus,
  Compass,
  Pencil,
  Train,
  Trash2,
  UserPlus,
  Users,
  Utensils,
  X,
} from 'lucide-react';

interface GroupCardProps {
  group: GroupDetailItem;
  onEdit: (group: GroupDetailItem) => void;
  onAssign: (group: GroupDetailItem) => void;
  onRemoveMember: (memberId: string, name: string) => void;
  onDeleteGroup: (groupId: string, groupName: string) => void;
}

export default function GroupCard({
  group,
  onEdit,
  onAssign,
  onRemoveMember,
  onDeleteGroup,
}: GroupCardProps) {
  const members: GroupMemberWithJamaah[] = group.group_members || [];
  const maxCap = group.max_capacity || group.capacity || 40;
  const isFull = members.length >= maxCap;

  // Helper untuk menentukan visual Badge secara kontekstual & dinamis
  const renderCategoryBadge = (categoryType: string) => {
    const typeLower = (categoryType || 'Bus').toLowerCase();

    if (typeLower.includes('bus')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200 uppercase">
          <Bus className="h-3 w-3" /> {categoryType}
        </span>
      );
    }

    if (
      typeLower.includes('kereta') ||
      typeLower.includes('train') ||
      typeLower.includes('haramain')
    ) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 uppercase">
          <Train className="h-3 w-3" /> {categoryType}
        </span>
      );
    }

    if (
      typeLower.includes('bimbingan') ||
      typeLower.includes('kloter') ||
      typeLower.includes('rombongan')
    ) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
          <Compass className="h-3 w-3" /> {categoryType}
        </span>
      );
    }

    if (
      typeLower.includes('catering') ||
      typeLower.includes('resto') ||
      typeLower.includes('makan')
    ) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 uppercase">
          <Utensils className="h-3 w-3" /> {categoryType}
        </span>
      );
    }

    // Default badge untuk kategori kustom lainnya
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200 uppercase">
        <Users className="h-3 w-3" /> {categoryType}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
      {/* Header Card */}
      <div className="p-5 border-b border-slate-100 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1.5">
            {renderCategoryBadge(group.group_type)}
            <h3 className="font-extrabold text-slate-900 text-sm leading-snug">
              {group.group_name}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              {group.schedules?.packages?.title || 'Paket Umrah'}
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(group)}
              className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition-all cursor-pointer"
              title="Edit Grup"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteGroup(group.id, group.group_name)}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
              title="Hapus Grup"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Notes (jika ada) */}
        {group.notes && (
          <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100 line-clamp-2">
            &quot;{group.notes}&quot;
          </p>
        )}

        {/* Progress Kapasitas */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between text-[11px] font-bold text-slate-600">
            <span>
              Terisi:{' '}
              <strong className="text-slate-900">{members.length}</strong>{' '}
              Jamaah
            </span>
            <span>Kapasitas: {maxCap}</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                isFull ? 'bg-rose-500' : 'bg-amber-500'
              }`}
              style={{
                width: `${Math.min((members.length / maxCap) * 100, 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Body List Anggota */}
      <div className="p-5 flex-1 space-y-2 max-h-56 overflow-y-auto">
        <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
          Anggota Terdaftar ({members.length})
        </div>
        {members.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 italic">
            Belum ada jamaah di grup ini.
          </div>
        ) : (
          members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-2 bg-slate-50 border border-slate-100 rounded-xl text-xs"
            >
              <div>
                <div className="font-bold text-slate-800 text-xs">
                  {m.jamaah.full_name}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">
                  Gender: {m.jamaah.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveMember(m.id, m.jamaah.full_name)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-all cursor-pointer"
                title="Keluarkan dari grup"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer Action */}
      <div className="p-4 bg-slate-50/80 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onAssign(group)}
          disabled={isFull}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
        >
          <UserPlus className="h-3.5 w-3.5" />
          {isFull ? 'Kapasitas Penuh' : 'Tambah Jamaah'}
        </button>
      </div>
    </div>
  );
}
