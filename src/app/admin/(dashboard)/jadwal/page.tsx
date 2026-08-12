'use client';

import ConfirmDeleteScheduleModal from '@/app/admin/(dashboard)/jadwal/_components/ConfirmDeleteScheduleModal';
import ScheduleFilterBar, {
  type StatusFilterType,
} from '@/app/admin/(dashboard)/jadwal/_components/ScheduleFilterBar';
import ScheduleFormModal from '@/app/admin/(dashboard)/jadwal/_components/ScheduleFormModal';
import ScheduleHeader from '@/app/admin/(dashboard)/jadwal/_components/ScheduleHeader';
import ScheduleStats from '@/app/admin/(dashboard)/jadwal/_components/ScheduleStats';
import ScheduleTable from '@/app/admin/(dashboard)/jadwal/_components/ScheduleTable';
import {
  deleteScheduleAction,
  getSchedulesAction,
  type ScheduleWithPackage,
} from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function SchedulesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Inisialisasi Tahun & Bulan Saat Ini
  const now = useMemo(() => new Date(), []);
  const currentYear = useMemo(() => now.getFullYear().toString(), [now]);
  const currentMonth = useMemo(
    () => (now.getMonth() + 1).toString().padStart(2, '0'),
    [now]
  );

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleWithPackage | null>(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);

  // Query Data
  const {
    data: schedules = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<ScheduleWithPackage[]>({
    queryKey: ['schedules'],
    queryFn: () => getSchedulesAction(),
  });

  // Ambil daftar tahun unik dari data keberangkatan (Selalu sertakan tahun berjalan)
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    yearsSet.add(currentYear);
    schedules.forEach((item) => {
      if (item.departure_date) {
        const year = new Date(item.departure_date).getFullYear().toString();
        yearsSet.add(year);
      }
    });
    return Array.from(yearsSet).sort();
  }, [schedules, currentYear]);

  // 🔹 TAHAP 1: Filter berdasarkan Tahun & Bulan terpilih saja
  const baseFilteredSchedules = useMemo(() => {
    return schedules.filter((item) => {
      let matchesYear = true;
      if (selectedYear !== 'ALL' && item.departure_date) {
        const itemYear = new Date(item.departure_date).getFullYear().toString();
        matchesYear = itemYear === selectedYear;
      }

      let matchesMonth = true;
      if (selectedMonth !== 'ALL' && item.departure_date) {
        const itemMonth = (new Date(item.departure_date).getMonth() + 1)
          .toString()
          .padStart(2, '0');
        matchesMonth = itemMonth === selectedMonth;
      }

      return matchesYear && matchesMonth;
    });
  }, [schedules, selectedYear, selectedMonth]);

  // 🔹 TAHAP 2: Filter berdasarkan Search Query & Status Filter (Menggunakan baseFilteredSchedules)
  const filteredSchedules = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    return baseFilteredSchedules.filter((item) => {
      // Cek pencarian kata kunci
      const matchesSearch = item.packages?.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      // Cek apakah jadwal sudah berangkat (departure_date < hari ini)
      const hasDeparted = item.departure_date
        ? item.departure_date < todayStr
        : false;

      let matchesStatus = true;
      if (statusFilter === 'AVAILABLE') {
        matchesStatus = item.remaining_quota > 0 && !hasDeparted;
      } else if (statusFilter === 'FULL') {
        matchesStatus = item.remaining_quota <= 0 && !hasDeparted;
      } else if (statusFilter === 'COMPLETED') {
        matchesStatus = hasDeparted;
      }

      return matchesSearch && matchesStatus;
    });
  }, [baseFilteredSchedules, searchQuery, statusFilter]);

  // Mutation Hapus
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteScheduleAction(id),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Berhasil Dihapus',
          description: res.message || 'Jadwal keberangkatan berhasil dihapus.',
        });
        queryClient.invalidateQueries({ queryKey: ['schedules'] });
        setIsDeleteModalOpen(false);
        setSelectedSchedule(null);
      } else {
        toast({
          title: 'Gagal Menghapus',
          description: res.message,
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      toast({
        title: 'Error Server',
        description: err.message || 'Terjadi kesalahan sistem saat menghapus.',
        variant: 'destructive',
      });
    },
  });

  // Handlers
  const handleOpenCreateModal = () => {
    setSelectedSchedule(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (schedule: ScheduleWithPackage) => {
    setSelectedSchedule(schedule);
    setIsFormModalOpen(true);
  };

  const handleDuplicateModal = (schedule: ScheduleWithPackage) => {
    setSelectedSchedule({ ...schedule, id: '' });
    setIsFormModalOpen(true);
    toast({
      title: 'Duplikat Jadwal',
      description: 'Silakan sesuaikan tanggal untuk jadwal baru ini.',
    });
  };

  const handleOpenDeleteModal = (schedule: ScheduleWithPackage) => {
    setSelectedSchedule(schedule);
    setIsDeleteModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Actions */}
      <ScheduleHeader
        onRefresh={() => refetch()}
        isFetching={isFetching}
        onCreateNew={handleOpenCreateModal}
      />

      {/* 2. Ringkasan Metrik / Stats (Menggunakan baseFilteredSchedules) */}
      <ScheduleStats data={baseFilteredSchedules} />

      {/* 3. Bar Pencarian & Filter */}
      <ScheduleFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        availableYears={availableYears}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        baseSchedules={baseFilteredSchedules}
        totalCount={baseFilteredSchedules.length}
      />

      {/* 4. Tabel Konten Utama (Menggunakan filteredSchedules) */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-2xs">
          <Loader2 className="h-8 w-8 text-amber-500 animate-spin mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Memuat data jadwal keberangkatan...
          </p>
        </div>
      ) : isError ? (
        <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl text-center space-y-3">
          <p className="text-xs font-semibold text-rose-600">
            {error instanceof Error
              ? error.message
              : 'Gagal memuat data jadwal keberangkatan.'}
          </p>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => refetch()}
            className="font-bold text-xs rounded-xl"
          >
            Coba Lagi
          </Button>
        </div>
      ) : (
        <ScheduleTable
          data={filteredSchedules}
          onEdit={handleOpenEditModal}
          onDelete={handleOpenDeleteModal}
        />
      )}

      {/* Modals */}
      <ScheduleFormModal
        isOpen={isFormModalOpen}
        initialData={selectedSchedule}
        onClose={() => {
          setIsFormModalOpen(false);
          setSelectedSchedule(null);
        }}
      />

      <ConfirmDeleteScheduleModal
        isOpen={isDeleteModalOpen}
        schedule={selectedSchedule}
        isDeleting={deleteMutation.isPending}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedSchedule(null);
        }}
        onConfirm={() => {
          if (selectedSchedule?.id) deleteMutation.mutate(selectedSchedule.id);
        }}
      />
    </div>
  );
}
