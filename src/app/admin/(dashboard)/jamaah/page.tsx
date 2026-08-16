'use client';

import { getSchedulesForGroupAction } from '@/app/admin/(dashboard)/grup/_lib/group.actions';
import JamaahFilterHeader, {
  type FilterState,
  type ScheduleOptionItem,
} from '@/app/admin/(dashboard)/jamaah/_components/JamaahFilterHeader';
import JamaahFormModal from '@/app/admin/(dashboard)/jamaah/_components/JamaahFormModal';
import JamaahTable from '@/app/admin/(dashboard)/jamaah/_components/JamaahTable';
import {
  deleteJamaahAction,
  getJamaahPaginatedAction,
  updateJamaahAction,
  type JamaahDetailItem,
} from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';
import { type JamaahFormValues } from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.schema';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useDebounce } from '@/hooks/use-debounce';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function AdminJamaahPage() {
  const queryClient = useQueryClient();
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear().toString();
  const currentMonthName = MONTH_NAMES[currentDate.getMonth()];

  // State Filter Utama
  const [filters, setFilters] = useState<FilterState>({
    year: currentYear,
    month: currentMonthName,
    scheduleId: 'all',
    search: '',
    gender: 'all',
    documentStatus: 'all',
  });

  // State Pagination
  const [page, setPage] = useState<number>(1);
  const limit = 10;

  // Modals & Dialog States
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedJamaah, setSelectedJamaah] = useState<JamaahDetailItem | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // 🔑 1. Debounce Search String (Menunggu 350ms setelah user selesai mengetik)
  const debouncedSearch = useDebounce(filters.search, 350);

  // 2. QUERY: Ambil Opsi Filter Schedules & Available Years
  const { data: filterOptions } = useQuery({
    queryKey: ['schedules-options'],
    queryFn: async () => {
      const schedules = await getSchedulesForGroupAction();
      const years = Array.from(
        new Set(
          schedules.map((s) =>
            new Date(s.departure_date).getFullYear().toString()
          )
        )
      ).sort();

      const formattedSchedules: ScheduleOptionItem[] = schedules.map((s) => ({
        id: s.id,
        packageTitle: s.packages?.title || 'Paket Umrah',
        departureDate: s.departure_date,
      }));

      return {
        availableYears: years.length > 0 ? years : [currentYear],
        allSchedules: formattedSchedules,
      };
    },
    staleTime: 1000 * 60 * 5, // Cache opsi filter selama 5 menit
  });

  // 3. QUERY: Fetch Data Jamaah Paginated (Server-Side Filter + Debounced Search)
  const {
    data: jamaahResponse,
    isLoading: loadingJamaah,
    isFetching,
  } = useQuery({
    queryKey: [
      'jamaah-paginated',
      page,
      limit,
      {
        year: filters.year,
        month: filters.month,
        scheduleId: filters.scheduleId,
        gender: filters.gender,
        documentStatus: filters.documentStatus,
        search: debouncedSearch, // Gunakan debounced search di queryKey
      },
    ],
    queryFn: () =>
      getJamaahPaginatedAction({
        page,
        limit,
        search: debouncedSearch,
        year: filters.year,
        month: filters.month,
        scheduleId: filters.scheduleId,
        gender: filters.gender,
        documentStatus: filters.documentStatus,
      }),
    // 🔑 Mencegah tabel me-refresh/flicker saat user sedang mengetik pencarian
    placeholderData: (previousData) => previousData,
  });

  const jamaahList: JamaahDetailItem[] = jamaahResponse?.data || [];
  const totalData: number = jamaahResponse?.meta.total || 0;
  const totalPages: number = jamaahResponse?.meta.totalPages || 1;

  // 4. MUTATION: Update Data Jamaah
  const updateJamaahMutation = useMutation({
    mutationFn: (values: JamaahFormValues) => updateJamaahAction(values),
    onSuccess: (res) => {
      if (res.success) {
        setIsModalOpen(false);
        void queryClient.invalidateQueries({ queryKey: ['jamaah-paginated'] });
      } else {
        alert(res.message);
      }
    },
  });

  // 5. MUTATION: Delete Data Jamaah
  const deleteJamaahMutation = useMutation({
    mutationFn: (id: string) => deleteJamaahAction(id),
    onSuccess: (res) => {
      if (res.success) {
        setDeleteTarget(null);
        void queryClient.invalidateQueries({ queryKey: ['jamaah-paginated'] });
      } else {
        alert(res.message);
      }
    },
  });

  // Handlers
  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => {
      const updated = { ...prev, ...newFilters };
      if ('year' in newFilters || 'month' in newFilters) {
        updated.scheduleId = 'all';
      }
      return updated;
    });
    setPage(1); // Reset ke halaman 1 setiap kali filter berubah
  };

  const handleResetFilter = () => {
    setFilters({
      year: currentYear,
      month: currentMonthName,
      scheduleId: 'all',
      search: '',
      gender: 'all',
      documentStatus: 'all',
    });
    setPage(1);
  };

  const handleOpenEditModal = (jamaah: JamaahDetailItem) => {
    setSelectedJamaah(jamaah);
    setIsModalOpen(true);
  };

  const handleRequestDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteJamaahMutation.mutate(deleteTarget.id);
    }
  };

  const handleSubmitEditForm = async (
    values: JamaahFormValues
  ): Promise<void> => {
    await updateJamaahMutation.mutateAsync(values);
  };

  return (
    <div className="space-y-6">
      {/* Header Utama */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Data Jamaah
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pusat kelola data identitas, paspor, dan berkas pendaftaran jamaah
            terdaftar.
          </p>
        </div>
        <Link
          href="/admin/pendaftaran"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Pendaftaran Baru
        </Link>
      </div>

      {/* Komponen Filter Header */}
      <JamaahFilterHeader
        filters={filters}
        availableYears={filterOptions?.availableYears || [currentYear]}
        allSchedules={filterOptions?.allSchedules || []}
        onFilterChange={handleFilterChange}
        onResetFilter={handleResetFilter}
      />

      {/* Info Total & Table Area */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <span>
              Filter Active: Tahun{' '}
              <strong className="text-slate-900">{filters.year}</strong> •
              Bulan: <strong className="text-slate-900">{filters.month}</strong>
            </span>
            {isFetching && !loadingJamaah && (
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full animate-pulse">
                Memperbarui...
              </span>
            )}
          </div>
          <div>
            Total: <strong className="text-slate-900">{totalData}</strong>{' '}
            Jamaah
          </div>
        </div>

        <JamaahTable
          data={jamaahList}
          loading={loadingJamaah}
          searchQuery={filters.search}
          onEdit={handleOpenEditModal}
          onDelete={handleRequestDelete}
        />

        {/* Kontrol Pagination UI */}
        {!loadingJamaah && totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 text-xs">
            <span className="text-slate-500 font-medium">
              Halaman <strong>{page}</strong> dari <strong>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" /> Sebelum
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
              >
                Lanjut <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <JamaahFormModal
        isOpen={isModalOpen}
        initialData={selectedJamaah}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitEditForm}
      />

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Hapus Data Jamaah?"
        description={`Apakah Anda yakin ingin menghapus "${deleteTarget?.name}"? Data yang dihapus akan dipindahkan ke arsip soft-delete.`}
        confirmLabel="Ya, Hapus Data"
        cancelLabel="Batal"
        variant="danger"
        isLoading={deleteJamaahMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
