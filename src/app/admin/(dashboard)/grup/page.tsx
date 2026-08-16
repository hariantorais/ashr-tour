'use client';

import AssignJamaahModal from '@/app/admin/(dashboard)/grup/_components/AssignJamaahModal';
import GroupCard from '@/app/admin/(dashboard)/grup/_components/GroupCard';
import GroupFormModal from '@/app/admin/(dashboard)/grup/_components/GroupFormModal';
import GroupTabNavigation, {
  type GroupTabCategory,
} from '@/app/admin/(dashboard)/grup/_components/GroupTabNavigation';
import ScheduleFilterHeader from '@/app/admin/(dashboard)/grup/_components/ScheduleFilterHeader';
import {
  getJamaahListAction,
  type JamaahDetailItem,
} from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import type { SearchableOption } from '@/components/ui/SearchableSelect';
import {
  deleteGroupAction,
  getGroupsAction,
  removeJamaahFromGroupAction,
  type GroupDetailItem,
} from '@/lib/actions/group.actions';
import { Calendar, Loader2, Plus, Users } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

interface ScheduleOption {
  id: string;
  departure_date: string;
  packages?: {
    title: string;
  } | null;
}

function GroupManagementContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 1. DERIVED STATE: Baca schedule_id langsung dari URL tanpa useEffect
  const selectedScheduleId = searchParams.get('schedule_id') || '';

  const currentDate = new Date();
  const currentYearStr = currentDate.getFullYear().toString();
  const currentMonthStr = (currentDate.getMonth() + 1)
    .toString()
    .padStart(2, '0');

  const [groups, setGroups] = useState<GroupDetailItem[]>([]);
  const [jamaahList, setJamaahList] = useState<JamaahDetailItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedYear, setSelectedYear] = useState<string>(currentYearStr);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [activeTab, setActiveTab] = useState<GroupTabCategory>('bus');

  // Modal & Dialog States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<GroupDetailItem | null>(
    null
  );
  const [assignGroupTarget, setAssignGroupTarget] =
    useState<GroupDetailItem | null>(null);

  const [deleteGroupTarget, setDeleteGroupTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [removeMemberTarget, setRemoveMemberTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ❌ HAPUS EFFECT INI UNTUK MENGHILANGKAN ERROR:
  // useEffect(() => {
  //   setSelectedScheduleId(scheduleIdFromUrl);
  // }, [scheduleIdFromUrl]);

  const fetchAllData = async () => {
    try {
      const [groupData, jamaahData] = await Promise.all([
        getGroupsAction(),
        getJamaahListAction(),
      ]);
      setGroups(groupData);
      setJamaahList(jamaahData);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : 'Terjadi kesalahan memuat data';
      console.error('Failed to fetch group data:', errorMsg);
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
        const errorMsg =
          err instanceof Error ? err.message : 'Terjadi kesalahan memuat data';
        console.error('Failed to load group data:', errorMsg);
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

  // Update URL via router (URL bertindak sebagai Single Source of Truth)
  const handleScheduleChange = (newScheduleId: string) => {
    if (!newScheduleId) {
      router.push('/admin/grup');
    } else {
      router.push(`/admin/grup?schedule_id=${newScheduleId}`);
    }
  };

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

  // Ekstraksi Jadwal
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
  const allSchedules: ScheduleOption[] = Array.from(scheduleMap.values());

  const availableYears = Array.from(
    new Set(
      allSchedules.map((s) =>
        new Date(s.departure_date).getFullYear().toString()
      )
    )
  ).sort();

  const filteredSchedules = allSchedules.filter((s) => {
    const depDate = new Date(s.departure_date);
    const yr = depDate.getFullYear().toString();
    const mo = (depDate.getMonth() + 1).toString().padStart(2, '0');

    const matchYear = selectedYear === 'all' || yr === selectedYear;
    const matchMonth = selectedMonth === 'all' || mo === selectedMonth;

    return matchYear && matchMonth;
  });

  const searchableScheduleOptions: SearchableOption[] = filteredSchedules.map(
    (s) => ({
      value: s.id,
      label: s.packages?.title || 'Paket Umrah',
      subLabel: `Keberangkatan: ${new Date(s.departure_date).toLocaleDateString(
        'id-ID',
        {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }
      )}`,
    })
  );

  const countForMonth = (monthCode: string) => {
    return allSchedules.filter((s) => {
      const depDate = new Date(s.departure_date);
      const yr = depDate.getFullYear().toString();
      const mo = (depDate.getMonth() + 1).toString().padStart(2, '0');
      const matchYear = selectedYear === 'all' || yr === selectedYear;
      return matchYear && mo === monthCode;
    }).length;
  };

  const groupsForSelectedSchedule = selectedScheduleId
    ? groups.filter((g) => g.schedule_id === selectedScheduleId)
    : [];

  const finalFilteredGroups = groupsForSelectedSchedule.filter(
    (g) => (g.group_type || 'bus') === activeTab
  );

  const busCount = groupsForSelectedSchedule.filter(
    (g) => (g.group_type || 'bus') === 'bus'
  ).length;
  const roomCount = groupsForSelectedSchedule.filter(
    (g) => g.group_type === 'room'
  ).length;
  const bimbinganCount = groupsForSelectedSchedule.filter(
    (g) => g.group_type === 'bimbingan'
  ).length;
  const otherCount = groupsForSelectedSchedule.filter(
    (g) => g.group_type === 'other'
  ).length;

  const totalAssignedJamaah = groupsForSelectedSchedule.reduce(
    (acc, g) => acc + (g.group_members?.length || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Utama */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Grup & Manifest
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pengelompokan jamaah berdasarkan Bus, Kamar Hotel, dan Rombongan
            Bimbingan.
          </p>
        </div>
        {selectedScheduleId && (
          <button
            type="button"
            onClick={() => {
              setSelectedGroup(null);
              setIsFormModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Buat Grup Baru
          </button>
        )}
      </div>

      {/* Sub Filter Header */}
      <ScheduleFilterHeader
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        selectedScheduleId={selectedScheduleId}
        availableYears={availableYears}
        searchableScheduleOptions={searchableScheduleOptions}
        allSchedulesCount={countForMonth}
        onYearChange={(yr) => setSelectedYear(yr)}
        onMonthChange={(mo) => setSelectedMonth(mo)}
        onScheduleChange={handleScheduleChange}
      />

      {/* Content Body */}
      {!selectedScheduleId ? (
        <div className="bg-white p-16 text-center rounded-2xl border border-dashed border-slate-300 text-slate-500 space-y-3">
          <Calendar className="h-10 w-10 text-slate-300 mx-auto" />
          <div className="font-extrabold text-slate-800 text-base">
            Pilih Jadwal Keberangkatan
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Cari dan pilih jadwal melalui pencari pintar di atas atau sesuaikan
            filter Bulan & Tahun.
          </p>
        </div>
      ) : loading ? (
        <div className="p-16 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-500" />
          Memuat data grup operasional...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Ringkasan KPI */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-amber-600 tracking-wider">
                Bus Keberangkatan
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {busCount} Bus
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Armada aktif
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-indigo-600 tracking-wider">
                Kamar Hotel
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {roomCount} Kamar
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Double / Triple / Quad
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-emerald-600 tracking-wider">
                Rombongan Bimbingan
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {bimbinganCount} Rombongan
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Muthawwif / Pembimbing
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                Jamaah Teralokasi
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {totalAssignedJamaah}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Di seluruh grup
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <GroupTabNavigation
            activeTab={activeTab}
            busCount={busCount}
            roomCount={roomCount}
            bimbinganCount={bimbinganCount}
            otherCount={otherCount}
            onTabChange={(tab) => setActiveTab(tab)}
          />

          {/* Grid Kartu Grup */}
          {finalFilteredGroups.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs space-y-2">
              <Users className="h-8 w-8 text-slate-300 mx-auto" />
              <div className="font-bold text-slate-700">
                Belum Ada Grup Kategori Ini
              </div>
              <p className="text-slate-400 max-w-sm mx-auto">
                Klik tombol &quot;Buat Grup Baru&quot; di atas untuk menambahkan
                item di kategori ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {finalFilteredGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onEdit={(g) => {
                    setSelectedGroup(g);
                    setIsFormModalOpen(true);
                  }}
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
        </div>
      )}

      {/* Modals & Dialogs */}
      <GroupFormModal
        key={selectedGroup ? selectedGroup.id : 'new-group'}
        isOpen={isFormModalOpen}
        initialData={selectedGroup}
        schedules={allSchedules}
        onClose={() => setIsFormModalOpen(false)}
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

export default function AdminGroupPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-500" />
          Memuat halaman manajemen grup...
        </div>
      }
    >
      <GroupManagementContent />
    </Suspense>
  );
}
