'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import AssignJamaahModal from '@/app/admin/(dashboard)/grup/_components/AssignJamaahModal';
import GroupCard from '@/app/admin/(dashboard)/grup/_components/GroupCard';
import GroupEmptyState from '@/app/admin/(dashboard)/grup/_components/GroupEmptyState';
import GroupFormModal from '@/app/admin/(dashboard)/grup/_components/GroupFormModal';
import GroupTabNavigation from '@/app/admin/(dashboard)/grup/_components/GroupTabNavigation';
import ScheduleFilterHeader from '@/app/admin/(dashboard)/grup/_components/ScheduleFilterHeader';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import type { SearchableOption } from '@/components/ui/SearchableSelect';
import { useToast } from '@/hooks/use-toast';
import { MONTH_NAMES } from '@/lib/constants/date.constants';

import {
  deleteGroupAction,
  getGroupsAction,
  getSchedulesForGroupAction,
  removeJamaahFromGroupAction,
  type GroupDetailItem,
  type GroupScheduleOption,
} from '@/app/admin/(dashboard)/grup/_lib/group.actions';
import {
  getJamaahListAction,
  type JamaahDetailItem,
} from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';

function GroupManagementContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const selectedScheduleId = searchParams.get('schedule_id') || '';

  const currentDate = new Date();
  const currentYearStr = currentDate.getFullYear().toString();

  const initialMonthParam = searchParams.get('month');
  let initialMonthName = MONTH_NAMES[currentDate.getMonth()];

  if (initialMonthParam) {
    if (initialMonthParam === 'all') {
      initialMonthName = 'all';
    } else if (!isNaN(Number(initialMonthParam))) {
      const idx = parseInt(initialMonthParam, 10) - 1;
      if (idx >= 0 && idx < 12) {
        initialMonthName = MONTH_NAMES[idx];
      }
    } else {
      initialMonthName = initialMonthParam;
    }
  }

  const [selectedYear, setSelectedYear] = useState<string>(
    searchParams.get('year') || currentYearStr
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonthName);
  const [activeTab, setActiveTab] = useState<string>('Bus');

  // Modal & Target States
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

  // TanStack Queries
  const { data: groups = [], isLoading: isLoadingGroups } = useQuery<
    GroupDetailItem[]
  >({
    queryKey: ['admin-groups-list'],
    queryFn: async () => await getGroupsAction(),
  });

  // 🔑 Query Jamaah berdasarkan Paket Keberangkatan yang Terpilih
  const { data: jamaahList = [], isLoading: isLoadingJamaah } = useQuery<
    JamaahDetailItem[]
  >({
    queryKey: ['admin-jamaah-available-list', selectedScheduleId],
    queryFn: async () => await getJamaahListAction(selectedScheduleId),
    enabled: !!selectedScheduleId,
  });

  const { data: allSchedules = [], isLoading: isLoadingSchedules } = useQuery<
    GroupScheduleOption[]
  >({
    queryKey: ['admin-schedules-for-group'],
    queryFn: async () => await getSchedulesForGroupAction(),
  });

  const loading = isLoadingGroups || isLoadingJamaah || isLoadingSchedules;

  // TanStack Mutations
  const deleteGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const res = await deleteGroupAction(groupId);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: () => {
      setDeleteGroupTarget(null);
      toast({ title: 'Berhasil', description: 'Grup berhasil dihapus.' });
      queryClient.invalidateQueries({ queryKey: ['admin-groups-list'] });
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const res = await removeJamaahFromGroupAction(memberId);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: () => {
      setRemoveMemberTarget(null);
      toast({
        title: 'Berhasil',
        description: 'Jamaah dikeluarkan dari grup.',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-groups-list'] });
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  // Handler Ganti Tahun & Bulan
  const handleYearChange = (newYear: string) => {
    setSelectedYear(newYear);
    router.push('/admin/grup');
  };

  const handleMonthChange = (newMonth: string) => {
    setSelectedMonth(newMonth);
    router.push('/admin/grup');
  };

  const handleScheduleChange = (newScheduleId: string) => {
    if (!newScheduleId) {
      router.push('/admin/grup');
    } else {
      router.push(`/admin/grup?schedule_id=${newScheduleId}`);
    }
  };

  // Processing Filter Keberangkatan Unik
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
    const moName = MONTH_NAMES[depDate.getMonth()];

    const matchYear = selectedYear === 'all' || yr === selectedYear;
    const matchMonth = selectedMonth === 'all' || moName === selectedMonth;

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

  // Auto Reset URL schedule_id
  useEffect(() => {
    if (searchableScheduleOptions.length === 0) {
      if (selectedScheduleId) {
        router.replace('/admin/grup');
      }
      return;
    }

    const isValidScheduleInCurrentFilter = searchableScheduleOptions.some(
      (opt) => opt.value === selectedScheduleId
    );

    if (!selectedScheduleId || !isValidScheduleInCurrentFilter) {
      const firstScheduleId = searchableScheduleOptions[0].value;
      router.replace(`/admin/grup?schedule_id=${firstScheduleId}`);
    }
  }, [selectedScheduleId, searchableScheduleOptions, router]);

  const countForMonth = (monthName: string) => {
    return allSchedules.filter((s) => {
      const depDate = new Date(s.departure_date);
      const yr = depDate.getFullYear().toString();
      const moName = MONTH_NAMES[depDate.getMonth()];
      const matchYear = selectedYear === 'all' || yr === selectedYear;
      return matchYear && moName === monthName;
    }).length;
  };

  const isCurrentScheduleValid = searchableScheduleOptions.some(
    (opt) => opt.value === selectedScheduleId
  );

  const groupsForSelectedSchedule =
    selectedScheduleId && isCurrentScheduleValid
      ? groups.filter((g) => g.schedule_id === selectedScheduleId)
      : [];

  // Processing Dynamic Categories
  const categoryMap = new Map<string, number>();
  groupsForSelectedSchedule.forEach((g) => {
    const cat = g.group_type || 'Bus';
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
  });

  const dynamicCategories = Array.from(categoryMap.entries()).map(
    ([key, count]) => ({
      key,
      label: key,
      count,
    })
  );

  if (dynamicCategories.length === 0) {
    dynamicCategories.push({ key: 'Bus', label: 'Bus', count: 0 });
  }

  const currentActiveTab = activeTab || dynamicCategories[0]?.key || 'Bus';

  const finalFilteredGroups = groupsForSelectedSchedule.filter(
    (g) =>
      (g.group_type || 'Bus').toLowerCase() === currentActiveTab.toLowerCase()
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
            Pengelompokan jamaah secara dinamis berdasarkan Bus, Rombongan,
            Kereta Cepat, dll.
          </p>
        </div>
        {selectedScheduleId && searchableScheduleOptions.length > 0 && (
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

      {/* Filter Header Component */}
      <ScheduleFilterHeader
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        selectedScheduleId={selectedScheduleId}
        availableYears={availableYears}
        searchableScheduleOptions={searchableScheduleOptions}
        allSchedulesCount={countForMonth}
        onYearChange={handleYearChange}
        onMonthChange={handleMonthChange}
        onScheduleChange={handleScheduleChange}
      />

      {/* Main Content Area */}
      {!selectedScheduleId || searchableScheduleOptions.length === 0 ? (
        <GroupEmptyState type="no-schedule-selected" />
      ) : loading ? (
        <div className="p-16 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-500" />
          Memuat data grup operasional...
        </div>
      ) : (
        <div className="space-y-6">
          <GroupTabNavigation
            activeTab={currentActiveTab}
            categories={dynamicCategories}
            onTabChange={(tab) => setActiveTab(tab)}
          />

          {finalFilteredGroups.length === 0 ? (
            <GroupEmptyState type="no-groups-in-tab" />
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
      />

      <AssignJamaahModal
        isOpen={assignGroupTarget !== null}
        group={assignGroupTarget}
        availableJamaah={jamaahList}
        onClose={() => setAssignGroupTarget(null)}
      />

      <ConfirmDialog
        isOpen={deleteGroupTarget !== null}
        title="Hapus Grup?"
        description={`Apakah Anda yakin ingin menghapus "${deleteGroupTarget?.name}"? Seluruh jamaah di grup ini akan dikeluarkan.`}
        confirmLabel="Ya, Hapus Grup"
        cancelLabel="Batal"
        variant="danger"
        isLoading={deleteGroupMutation.isPending}
        onConfirm={() =>
          deleteGroupTarget && deleteGroupMutation.mutate(deleteGroupTarget.id)
        }
        onClose={() => setDeleteGroupTarget(null)}
      />

      <ConfirmDialog
        isOpen={removeMemberTarget !== null}
        title="Keluarkan Jamaah dari Grup?"
        description={`Apakah Anda yakin ingin mengeluarkan "${removeMemberTarget?.name}" dari grup ini?`}
        confirmLabel="Ya, Keluarkan"
        cancelLabel="Batal"
        variant="danger"
        isLoading={removeMemberMutation.isPending}
        onConfirm={() =>
          removeMemberTarget &&
          removeMemberMutation.mutate(removeMemberTarget.id)
        }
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
