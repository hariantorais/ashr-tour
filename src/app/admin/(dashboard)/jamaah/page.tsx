'use client';

import JamaahFormModal from '@/app/admin/(dashboard)/jamaah/_components/JamaahFormModal';
import JamaahTable from '@/app/admin/(dashboard)/jamaah/_components/JamaahTable';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import {
  deleteJamaahAction,
  getJamaahListAction,
  updateJamaahAction,
  type JamaahDetailItem,
} from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';
import { type JamaahFormValues } from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.schema';
import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function AdminJamaahPage() {
  const [jamaahList, setJamaahList] = useState<JamaahDetailItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJamaah, setSelectedJamaah] = useState<JamaahDetailItem | null>(
    null
  );

  // Confirm Delete Dialog State
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchJamaah = async () => {
    try {
      const data = await getJamaahListAction();
      setJamaahList(data);
    } catch (err: unknown) {
      console.error('Failed to fetch jamaah:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadJamaah() {
      try {
        const data = await getJamaahListAction();
        if (isMounted) {
          setJamaahList(data);
        }
      } catch (err: unknown) {
        console.error('Failed to fetch jamaah:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadJamaah();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenEditModal = (jamaah: JamaahDetailItem) => {
    setSelectedJamaah(jamaah);
    setIsModalOpen(true);
  };

  const handleRequestDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    const res = await deleteJamaahAction(deleteTarget.id);
    setDeleting(false);

    if (res.success) {
      setDeleteTarget(null);
      await fetchJamaah();
    } else {
      alert(res.message);
    }
  };

  const handleSubmitEditForm = async (values: JamaahFormValues) => {
    const res = await updateJamaahAction(values);

    if (res.success) {
      setIsModalOpen(false);
      await fetchJamaah();
    }

    return res;
  };

  const filteredJamaah = jamaahList.filter((item) => {
    const q = searchQuery.toLowerCase();
    const regNumber =
      item.registrations?.registration_number?.toLowerCase() || '';
    const packageName =
      item.registrations?.schedules?.packages?.title?.toLowerCase() || '';

    return (
      item.full_name.toLowerCase().includes(q) ||
      (item.nik && item.nik.toLowerCase().includes(q)) ||
      (item.phone && item.phone.toLowerCase().includes(q)) ||
      (item.passport_number &&
        item.passport_number.toLowerCase().includes(q)) ||
      regNumber.includes(q) ||
      packageName.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header tanpa tombol Tambah Jamaah Mandiri */}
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
        {/* Shortcut jika admin ingin melakukan pendaftaran baru */}
        <Link
          href="/admin/pendaftaran"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Pendaftaran Baru
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, NIK, No. Paspor, No. Registrasi, atau Paket..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Total: <strong>{filteredJamaah.length}</strong> Jamaah
        </div>
      </div>

      {/* Tabel Component */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <JamaahTable
          data={filteredJamaah}
          loading={loading}
          searchQuery={searchQuery}
          onEdit={handleOpenEditModal}
          onDelete={handleRequestDelete}
        />
      </div>

      {/* Reusable Form Modal khusus Edit Data */}
      <JamaahFormModal
        isOpen={isModalOpen}
        initialData={selectedJamaah}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitEditForm}
      />

      {/* Reusable ConfirmDialog untuk Hapus Data */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title={`Hapus Data Jamaah?`}
        description={`Apakah Anda yakin ingin menghapus "${deleteTarget?.name}"? Data yang dihapus akan dipindahkan ke arsip soft-delete.`}
        confirmLabel="Ya, Hapus Data"
        cancelLabel="Batal"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
