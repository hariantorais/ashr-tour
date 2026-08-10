'use client';

import {
  type GroupDetailItem,
  type GroupMemberWithJamaah,
} from '@/lib/actions/group.actions';
import { Bus, Home, Trash2, UserPlus, Users, X } from 'lucide-react';

interface GroupCardProps {
  group: GroupDetailItem;
  onAssign: (group: GroupDetailItem) => void;
  onRemoveMember: (memberId: string, name: string) => void;
  onDeleteGroup: (groupId: string, groupName: string) => void;
}

export default function GroupCard({
  group,
  onAssign,
  onRemoveMember,
  onDeleteGroup,
}: GroupCardProps) {
  const members: GroupMemberWithJamaah[] = group.group_members || [];
  const maxCap = group.max_capacity || group.capacity || 40;
  const isFull = members.length >= maxCap;

  const getGroupIcon = (type?: string | null) => {
    switch (type) {
      case 'bus':
        return <Bus className="h-5 w-5 text-amber-600" />;
      case 'room':
        return <Home className="h-5 w-5 text-indigo-600" />;
      default:
        return <Users className="h-5 w-5 text-emerald-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
      <div className="p-5 border-b border-slate-100 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-100 rounded-xl">
              {getGroupIcon(group.group_type)}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                {group.group_name}
              </h3>
              <p className="text-[11px] text-slate-500">
                {group.schedules?.packages?.title || 'Paket Umrah'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDeleteGroup(group.id, group.group_name)}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
            title="Hapus Grup"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-bold text-slate-600">
            <span>Terisi: {members.length} Jamaah</span>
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

      <div className="p-5 flex-1 space-y-2 max-h-60 overflow-y-auto">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Daftar Anggota Grup ({members.length})
        </div>
        {members.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 italic">
            Belum ada jamaah di grup ini.
          </div>
        ) : (
          members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs"
            >
              <div>
                <div className="font-bold text-slate-900">
                  {m.jamaah.full_name}
                </div>
                <div className="text-[10px] text-slate-400">
                  {m.jamaah.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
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

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onAssign(group)}
          disabled={isFull}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          {isFull ? 'Grup Sudah Penuh' : 'Tambah Jamaah'}
        </button>
      </div>
    </div>
  );
}
