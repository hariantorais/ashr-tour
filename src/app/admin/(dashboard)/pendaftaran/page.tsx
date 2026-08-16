'use client';

import AdminRegistrationModal from '@/app/admin/(dashboard)/pendaftaran/_components/AdminRegistrationModal';
import RegistrationFilterHeader, {
  type RegistrationFilterState,
} from '@/app/admin/(dashboard)/pendaftaran/_components/RegistrationFilterHeader';
import RegistrationTable from '@/app/admin/(dashboard)/pendaftaran/_components/RegistrationTable';

import {
  createRegistrationByAdminAction,
  deleteRegistrationAction,
  getRegistrationFilterOptionsAction,
  getRegistrationsPaginatedAction,
  updateRegistrationAction,
  updateRegistrationStatusAction,
  type RegistrationItem,
} from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.actions';
import { type RegistrationFormValues } from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.schema';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { useToast } from '@/hooks/use-toast';
import { exportRegistrationsToExcel } from '@/lib/excel/exportRegistrations';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Loader2, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function AdminPendaftaranPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const now = useMemo(() => new Date(), []);
  const currentYear = useMemo(() => now.getFullYear().toString(), [now]);
  const currentMonth = useMemo(
    () => (now.getMonth() + 1).toString().padStart(2, '0'),
    [now]
  );

  // State Filter Utama
  const [filters, setFilters] = useState<RegistrationFilterState>({
    search: '',
    status: 'all',
    roomType: 'all',
    year: currentYear,
    month: currentMonth,
    packageName: 'all',
  });

  const [page, setPage] = useState<number>(1);
  const limit = 10;

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRegistration, setEditingRegistration] =
    useState<RegistrationItem | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(filters.search, 350);

  // 🔑 Query Opsi Global dari Server (Tipe: { years: string[]; packages: string[] })
  const { data: filterOptions } = useQuery({
    queryKey: ['registration-filter-options'],
    queryFn: () => getRegistrationFilterOptionsAction(),
  });

  const availableYears = filterOptions?.years || [currentYear];
  // 🔑 FIX TS2339: filterOptions.packages sudah berupa string[] (Judul Paket), tidak perlu me-map .title lagi
  const packageOptions = filterOptions?.packages || [];

  // Query Pendaftaran Terpaginasi
  const { data: registrationResponse, isLoading } = useQuery({
    queryKey: [
      'registrations-paginated',
      page,
      limit,
      {
        status: filters.status,
        roomType: filters.roomType,
        year: filters.year,
        month: filters.month,
        packageName: filters.packageName,
        search: debouncedSearch,
      },
    ],
    queryFn: () =>
      getRegistrationsPaginatedAction({
        page,
        limit,
        search: debouncedSearch,
        status: filters.status,
        roomType: filters.roomType,
        year: filters.year,
        month: filters.month,
        packageName: filters.packageName,
      }),
    placeholderData: (previousData) => previousData,
  });

  const registrationsList = registrationResponse?.data || [];
  const totalData = registrationResponse?.meta.total || 0;
  const totalPages = registrationResponse?.meta.totalPages || 1;

  const handleFilterChange = (newFilters: Partial<RegistrationFilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPage(1);
  };

  const handleResetFilter = () => {
    setFilters({
      search: '',
      status: 'all',
      roomType: 'all',
      year: currentYear,
      month: currentMonth,
      packageName: 'all',
    });
    setPage(1);
  };

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      newStatus,
    }: {
      id: string;
      newStatus: RegistrationItem['status'];
    }) => updateRegistrationStatusAction(id, newStatus),
    onSuccess: (res) => {
      if (res.success) {
        toast({ title: 'Status Diperbarui', description: res.message });
        void queryClient.invalidateQueries({
          queryKey: ['registrations-paginated'],
        });
      } else {
        toast({
          title: 'Gagal Memperbarui',
          description: res.message,
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      toast({
        title: 'Error Server',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  const upsertMutation = useMutation({
    mutationFn: async (values: RegistrationFormValues) => {
      const res = editingRegistration
        ? await updateRegistrationAction(editingRegistration.id, values)
        : await createRegistrationByAdminAction(values);

      return { ...res, message: res.message ?? '' };
    },
    onSuccess: (res) => {
      if (res.success) {
        void queryClient.invalidateQueries({
          queryKey: ['registrations-paginated'],
        });
        setIsModalOpen(false);
        setEditingRegistration(null);
        toast({
          title: editingRegistration
            ? 'Pendaftaran Diperbarui'
            : 'Pendaftaran Berhasil',
          description: res.message || 'Data pendaftaran berhasil disimpan.',
        });
      } else {
        toast({
          title: 'Gagal Menyimpan',
          description: res.message || 'Terjadi kesalahan saat menyimpan.',
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      toast({
        title: 'Error Server',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRegistrationAction(id),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Pendaftaran Dihapus',
          description: 'Data berhasil dihapus.',
        });
        void queryClient.invalidateQueries({
          queryKey: ['registrations-paginated'],
        });
        setDeleteTargetId(null);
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
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  const handleExportExcel = () => {
    if (registrationsList.length === 0) {
      toast({
        title: 'Data Kosong',
        description: 'Tidak ada data pendaftaran yang bisa diekspor.',
        variant: 'destructive',
      });
      return;
    }
    exportRegistrationsToExcel(registrationsList);
    toast({
      title: 'Ekspor Berhasil',
      description: 'Laporan Excel pendaftaran berhasil diunduh.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manajemen Pendaftaran
          </h1>
          <p className="text-xs text-slate-500">
            Kelola pendaftaran jamaah, konfirmasi pembayaran, dan ekspor laporan
            Excel.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleExportExcel}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
          >
            <Download className="h-4 w-4 mr-1.5" /> Ekspor Excel
          </Button>
          <Button
            onClick={() => {
              setEditingRegistration(null);
              setIsModalOpen(true);
            }}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
          >
            <Plus className="h-4 w-4 mr-1.5" /> Daftarkan Jamaah Baru
          </Button>
        </div>
      </div>

      {/* Header Filter */}
      <RegistrationFilterHeader
        filters={filters}
        packageOptions={packageOptions}
        availableYears={availableYears}
        defaultYear={currentYear}
        defaultMonth={currentMonth}
        onFilterChange={handleFilterChange}
        onResetFilter={handleResetFilter}
      />

      {/* Tabel Data Terpaginasi */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat data pendaftaran jamaah...
        </div>
      ) : (
        <RegistrationTable
          data={registrationsList}
          page={page}
          totalPages={totalPages}
          totalData={totalData}
          onPageChange={(newPage) => setPage(newPage)}
          onUpdateStatus={(id, status) =>
            updateStatusMutation.mutate({ id, newStatus: status })
          }
          onEdit={(item) => {
            setEditingRegistration(item);
            setIsModalOpen(true);
          }}
          onDelete={(id) => setDeleteTargetId(id)}
        />
      )}

      {/* Modals & Dialog Confirm */}
      <AdminRegistrationModal
        isOpen={isModalOpen}
        initialData={editingRegistration}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRegistration(null);
        }}
        onSubmit={async (values) => {
          const res = await upsertMutation.mutateAsync(values);
          return { success: res.success, message: res.message };
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        isLoading={deleteMutation.isPending}
        title="Hapus Pendaftaran?"
        description="Data pendaftaran ini akan dipindahkan ke folder sampah."
        confirmLabel="Ya, Hapus Pendaftaran"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={() => {
          if (deleteTargetId) deleteMutation.mutate(deleteTargetId);
        }}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
