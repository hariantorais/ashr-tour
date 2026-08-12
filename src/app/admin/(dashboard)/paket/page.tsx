'use client';

import ConfirmDeletePackageModal from '@/app/admin/(dashboard)/paket/_components/ConfirmDeletePackageModal';
import PackageFormModal from '@/app/admin/(dashboard)/paket/_components/PackageFormModal';
import PackageTable from '@/app/admin/(dashboard)/paket/_components/PackageTable';
import { type PackageItem } from '@/app/admin/(dashboard)/paket/_lib/package.actions';
import { Package, Plus, Search } from 'lucide-react';
import { useState } from 'react';

export default function AdminPackagesPage() {
  const [searchQuery, setSearchQuery] = useState('');

  // State UI sederhana
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(
    null
  );

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const handleOpenCreate = () => {
    setSelectedPackage(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (pkg: PackageItem) => {
    setSelectedPackage(pkg);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (id: string, title: string) => {
    setDeleteTarget({ id, title });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Package className="h-6 w-6 text-amber-500" />
            Manajemen Paket Umrah
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola katalog paket umrah, harga dasar, dan brosur penawaran.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-2xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Buat Paket Baru
        </button>
      </div>

      {/* Filter / Search */}
      <div className="flex items-center gap-3 bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <Search className="h-4 w-4 text-slate-400 ml-2" />
        <input
          type="text"
          placeholder="Cari berdasarkan nama atau kategori paket..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden bg-transparent"
        />
      </div>

      {/* Tabel Komponen (Menangani Query-nya Sendiri) */}
      <PackageTable
        searchQuery={searchQuery}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Modal Form (Menangani Upsert Mutation Sendiri) */}
      <PackageFormModal
        isOpen={isFormOpen}
        initialData={selectedPackage}
        onClose={() => setIsFormOpen(false)}
      />

      {/* Modal Konfirmasi Hapus (Menangani Delete Mutation Sendiri) */}
      <ConfirmDeletePackageModal
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
