'use client';

import AssignJamaahModal from '@/components/admin/grup/AssignJamaahModal';
import GroupCard from '@/components/admin/grup/GroupCard';
import GroupFormModal from '@/components/admin/grup/GroupFormModal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import {
  deleteGroupAction,
  getGroupsAction,
  removeJamaahFromGroupAction,
  type GroupDetailItem,
} from '@/lib/actions/group.actions';
import {
  getJamaahListAction,
  type JamaahDetailItem,
} from '@/lib/actions/jamaah.actions';
import { Loader2, Plus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ScheduleOption {
  id: string;
  departure_date: string;
  packages?: {
    title: string;
  } | null;
}

export default function AdminGroupPage() {
  const [groups, setGroups] = useState<GroupDetailItem[]>([]);
  const [jamaahList, setJamaahList] = useState<JamaahDetailItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [assignGroupTarget, setAssignGroupTarget] =
    useState<GroupDetailItem | null>(null);

  // Delete Confirm Dialog States
  const [deleteGroupTarget, setDeleteGroupTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [removeMemberTarget, setRemoveMemberTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAllData = async () => {
    try {
      const [groupData, jamaahData] = await Promise.all([
        getGroupsAction(),
        getJamaahListAction(),
      ]);
      setGroups(groupData);
      setJamaahList(jamaahData);
    } catch (err: unknown) {
      console.error('Failed to fetch group data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [groupData, jamaahData] = await Promise.all([
          getGroupsAction(),
          getJamaahListAction(),
        ]);
        if (isMounted) {
          setGroups(groupData);
          setJamaahList(jamaahData);
        }
      } catch (err: unknown) {
        console.error('Failed to load group data:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleConfirmDeleteGroup = async () => {
    if (!deleteGroupTarget) return;
    setDeleting(true);
    const res = await deleteGroupAction(deleteGroupTarget.id);
    setDeleting(false);

    if (res.success) {
      setDeleteGroupTarget(null);
      await fetchAllData();
    } else {
      alert(res.message);
    }
  };

  const handleConfirmRemoveMember = async () => {
    if (!removeMemberTarget) return;
    setDeleting(true);
    const res = await removeJamaahFromGroupAction(removeMemberTarget.id);
    setDeleting(false);

    if (res.success) {
      setRemoveMemberTarget(null);
      await fetchAllData();
    } else {
      alert(res.message);
    }
  };

  // Ekstraksi Jadwal Keberangkatan Unik Tanpa Error Map Tuple
  const scheduleMap = new Map<string, ScheduleOption>();
  groups.forEach((g) => {
    if (g.schedules && g.schedules.id) {
      scheduleMap.set(g.schedules.id, {
        id: g.schedules.id,
        departure_date: g.schedules.departure_date,
        packages: g.schedules.packages,
      });
    }
  });
  const scheduleOptions: ScheduleOption[] = Array.from(scheduleMap.values());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manajemen Grup & Bus
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pengelompokan jamaah berdasarkan Bus, Kamar Hotel, dan Rombongan
            Bimbingan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Buat Grup Baru
        </button>
      </div>

      {/* Grid Content */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-500" />
          Memuat data grup...
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs">
          <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
          Belum ada grup yang dibuat. Klik tombol &quot;Buat Grup Baru&quot; di
          atas.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onAssign={(g) => setAssignGroupTarget(g)}
              onRemoveMember={(memberId, name) =>
                setRemoveMemberTarget({ id: memberId, name })
              }
              onDeleteGroup={(groupId, groupName) =>
                setDeleteGroupTarget({ id: groupId, name: groupName })
              }
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <GroupFormModal
        isOpen={isCreateModalOpen}
        schedules={scheduleOptions}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchAllData}
      />

      <AssignJamaahModal
        isOpen={assignGroupTarget !== null}
        group={assignGroupTarget}
        availableJamaah={jamaahList}
        onClose={() => setAssignGroupTarget(null)}
        onSuccess={fetchAllData}
      />

      <ConfirmDialog
        isOpen={deleteGroupTarget !== null}
        title="Hapus Grup?"
        description={`Apakah Anda yakin ingin menghapus "${deleteGroupTarget?.name}"? Seluruh jamaah di grup ini akan dikeluarkan.`}
        confirmLabel="Ya, Hapus Grup"
        cancelLabel="Batal"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleConfirmDeleteGroup}
        onClose={() => setDeleteGroupTarget(null)}
      />

      <ConfirmDialog
        isOpen={removeMemberTarget !== null}
        title="Keluarkan Jamaah dari Grup?"
        description={`Apakah Anda yakin ingin mengeluarkan "${removeMemberTarget?.name}" dari grup ini?`}
        confirmLabel="Ya, Keluarkan"
        cancelLabel="Batal"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleConfirmRemoveMember}
        onClose={() => setRemoveMemberTarget(null)}
      />
    </div>
  );
}
