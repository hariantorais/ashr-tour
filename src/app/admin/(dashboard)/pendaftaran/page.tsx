'use client';

import AdminRegistrationModal from '@/app/admin/(dashboard)/pendaftaran/_components/AdminRegistrationModal';
import RegistrationTable from '@/app/admin/(dashboard)/pendaftaran/_components/RegistrationTable';
import {
  createRegistrationByAdminAction,
  deleteRegistrationAction,
  getRegistrationsAction,
  updateRegistrationAction,
  updateRegistrationStatusAction,
  type RegistrationItem,
} from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.actions';
import { type RegistrationFormValues } from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.schema';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { exportRegistrationsToExcel } from '@/lib/excel/exportRegistrations';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Filter, Loader2, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function AdminPendaftaranPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRegistration, setEditingRegistration] =
    useState<RegistrationItem | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // 🔹 Fetching Data Menggunakan React Query (Bebas useEffect)
  const { data: registrations = [], isLoading } = useQuery<RegistrationItem[]>({
    queryKey: ['registrations'],
    queryFn: () => getRegistrationsAction(),
  });

  // 🔹 Mutation: Update Status
  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      newStatus,
    }: {
      id: string;
      newStatus: 'pending' | 'approved' | 'rejected' | 'cancelled';
    }) => updateRegistrationStatusAction(id, newStatus),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Status Diperbarui',
          description: res.message,
        });
        queryClient.invalidateQueries({ queryKey: ['registrations'] });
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

  // 🔹 Mutation: Upsert Form (Tambah / Edit)
  const upsertMutation = useMutation({
    mutationFn: async (values: RegistrationFormValues) => {
      const res = editingRegistration
        ? await updateRegistrationAction(editingRegistration.id, values)
        : await createRegistrationByAdminAction(values);

      return {
        ...res,
        message: res.message ?? '',
      };
    },
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['registrations'] });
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
          description:
            res.message || 'Terjadi kesalahan saat menyimpan pendaftaran.',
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

  // 🔹 Mutation: Hapus Pendaftaran
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRegistrationAction(id),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Pendaftaran Dihapus',
          description: 'Data pendaftaran berhasil dihapus.',
        });
        queryClient.invalidateQueries({ queryKey: ['registrations'] });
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

  const handleUpdateStatus = (
    id: string,
    newStatus: 'pending' | 'approved' | 'rejected' | 'cancelled'
  ) => {
    updateStatusMutation.mutate({ id, newStatus });
  };

  const handleAdminSubmit = async (
    values: RegistrationFormValues
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await upsertMutation.mutateAsync(values);
      return { success: res.success, message: res.message };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Terjadi kesalahan',
      };
    }
  };

  const handleEditClick = (item: RegistrationItem) => {
    setEditingRegistration(item);
    setIsModalOpen(true);
  };

  // Filter pencarian dan status dihitung secara derived (tanpa state/effect)
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((item) => {
      const mainJamaah =
        item.jamaah && item.jamaah.length > 0 ? item.jamaah[0] : null;
      const nameMatch =
        mainJamaah?.full_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) || false;
      const regMatch = item.registration_number
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesSearch = nameMatch || regMatch;
      const matchesStatus = statusFilter ? item.status === statusFilter : true;
      return matchesSearch && matchesStatus;
    });
  }, [registrations, searchTerm, statusFilter]);

  const handleExportExcel = () => {
    if (filteredRegistrations.length === 0) {
      toast({
        title: 'Data Kosong',
        description: 'Tidak ada data pendaftaran yang bisa diekspor.',
        variant: 'destructive',
      });
      return;
    }
    exportRegistrationsToExcel(filteredRegistrations);
    toast({
      title: 'Ekspor Berhasil',
      description: 'Laporan Excel pendaftaran berhasil diunduh.',
    });
  };

  return (
    <div className="space-y-6">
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

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Cari nama jamaah atau nomor pendaftaran..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                const val = value ?? '';
                setStatusFilter(val === 'all' ? '' : val);
              }}
            >
              <SelectTrigger className="w-full text-xs">
                <SelectValue placeholder="-- Semua Status --" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">-- Semua Status --</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Disetujui</SelectItem>
                <SelectItem value="rejected">Ditolak</SelectItem>
                <SelectItem value="cancelled">Dibatalkan</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat data pendaftaran jamaah...
        </div>
      ) : (
        <RegistrationTable
          data={filteredRegistrations}
          onUpdateStatus={handleUpdateStatus}
          onEdit={handleEditClick}
          onDelete={(id) => setDeleteTargetId(id)}
        />
      )}

      <AdminRegistrationModal
        isOpen={isModalOpen}
        initialData={editingRegistration}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRegistration(null);
        }}
        onSubmit={handleAdminSubmit}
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
