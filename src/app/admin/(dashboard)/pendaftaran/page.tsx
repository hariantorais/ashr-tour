'use client';

import AdminRegistrationModal from '@/components/admin/pendaftaran/AdminRegistrationModal';
import RegistrationTable from '@/components/admin/pendaftaran/RegistrationTable';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import {
  createRegistrationByAdminAction,
  deleteRegistrationAction,
  getRegistrationsAction,
  updateRegistrationAction,
  updateRegistrationStatusAction,
  type RegistrationItem,
} from '@/lib/actions/registration.actions';
import { exportRegistrationsToExcel } from '@/lib/excel/exportRegistrations'; // 👈 Import helper
import { type RegistrationFormValues } from '@/schemas/registration.schema';
import { Download, Filter, Loader2, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function AdminPendaftaranPage() {
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRegistration, setEditingRegistration] =
    useState<RegistrationItem | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  const fetchRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getRegistrationsAction();
      setRegistrations(data);
    } catch (err) {
      console.error(err);
      toast({
        title: 'Gagal Memuat Data',
        description: 'Tidak dapat mengambil daftar pendaftaran jamaah.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const data = await getRegistrationsAction();
        if (isMounted) {
          setRegistrations(data);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          setLoading(false);
          toast({
            title: 'Gagal Memuat Data',
            description: 'Tidak dapat mengambil daftar pendaftaran jamaah.',
            variant: 'destructive',
          });
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [toast]);

  const handleUpdateStatus = async (
    id: string,
    newStatus: 'pending' | 'approved' | 'rejected' | 'cancelled'
  ) => {
    const res = await updateRegistrationStatusAction(id, newStatus);
    if (res.success) {
      setRegistrations((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
      toast({
        title: 'Status Diperbarui',
        description: res.message,
      });
    } else {
      toast({
        title: 'Gagal Memperbarui',
        description: res.message,
        variant: 'destructive',
      });
    }
  };

  const handleAdminSubmit = async (values: RegistrationFormValues) => {
    const res = editingRegistration
      ? await updateRegistrationAction(editingRegistration.id, values)
      : await createRegistrationByAdminAction(values);

    if (res.success) {
      await fetchRegistrations();
      setIsModalOpen(false);
      setEditingRegistration(null);
      toast({
        title: editingRegistration
          ? 'Pendaftaran Diperbarui'
          : 'Pendaftaran Berhasil',
        description: res.message || 'Data pendaftaran berhasil disimpan.',
      });
      return { success: true };
    } else {
      toast({
        title: 'Gagal Menyimpan',
        description:
          res.message || 'Terjadi kesalahan saat menyimpan pendaftaran.',
        variant: 'destructive',
      });
      return { success: false, message: res.message };
    }
  };

  const handleEditClick = (item: RegistrationItem) => {
    setEditingRegistration(item);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    const res = await deleteRegistrationAction(deleteTargetId);
    setIsDeleting(false);

    if (res.success) {
      setRegistrations((prev) => prev.filter((r) => r.id !== deleteTargetId));
      setDeleteTargetId(null);
      toast({
        title: 'Pendaftaran Dihapus',
        description: 'Data pendaftaran berhasil dihapus.',
      });
    } else {
      toast({
        title: 'Gagal Menghapus',
        description: res.message,
        variant: 'destructive',
      });
    }
  };

  // Trigger Ekspor Excel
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

  const filteredRegistrations = registrations.filter((item) => {
    const mainJamaah =
      item.jamaah && item.jamaah.length > 0 ? item.jamaah[0] : null;
    const nameMatch =
      mainJamaah?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      false;
    const regMatch = item.registration_number
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesSearch = nameMatch || regMatch;
    const matchesStatus = statusFilter ? item.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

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

        {/* Tombol Aksi Header */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all shadow-xs"
          >
            <Download className="h-4 w-4" /> Ekspor Excel
          </button>
          <button
            onClick={() => {
              setEditingRegistration(null);
              setIsModalOpen(true);
            }}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all shadow-xs"
          >
            <Plus className="h-4 w-4" /> Daftarkan Jamaah Baru
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama jamaah atau nomor pendaftaran..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 bg-white"
            >
              <option value="">-- Semua Status --</option>
              <option value="pending">Pending</option>
              <option value="approved">Disetujui</option>
              <option value="rejected">Ditolak</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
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
        isLoading={isDeleting}
        title="Hapus Pendaftaran?"
        description="Data pendaftaran ini akan dipindahkan ke folder sampah."
        confirmLabel="Ya, Hapus Pendaftaran"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
