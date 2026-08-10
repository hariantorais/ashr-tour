'use client';

import PackageFormModal from '@/components/admin/paket/PackageFormModal';
import PackageStats from '@/components/admin/paket/PackageStats'; // 👈 Impor Quick Stats
import PackageTable, {
  PackageItem,
} from '@/components/admin/paket/PackageTable';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import {
  deletePackageAction,
  getPackagesAction,
  upsertPackageAction,
} from '@/lib/actions/package.actions';
import { PackageFormValues } from '@/schemas/package.schema';
import { Filter, Loader2, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AdminPaketPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(''); // 👈 State Filter Kategori

  // State Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(
    null
  );

  // State Confirm Delete Dialog
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        const data = await getPackagesAction();
        if (isMounted) {
          setPackages((data as PackageItem[]) || []);
        }
      } catch (err) {
        console.error(err);
        toast({
          title: 'Gagal Memuat Data',
          description: 'Terjadi kesalahan saat mengambil daftar paket.',
          variant: 'destructive',
        });
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void fetchData();

    return () => {
      isMounted = false;
    };
  }, [toast]);

  const handleOpenAdd = () => {
    setSelectedPackage(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pkg: PackageItem) => {
    setSelectedPackage(pkg);
    setIsModalOpen(true);
  };

  // 🎯 FUNGSI DUPLIKAT PAKET
  const handleOpenDuplicate = (pkg: PackageItem) => {
    const duplicatedPackage: PackageItem = {
      ...pkg,
      id: '', // Reset ID agar dianggap data baru
      title: `${pkg.title} (Salinan)`,
      slug: `${pkg.slug}-salinan`,
    };

    setSelectedPackage(duplicatedPackage);
    setIsModalOpen(true);

    toast({
      title: 'Duplikat Master Paket',
      description:
        'Silakan sesuaikan judul, slug, dan harga untuk paket baru ini.',
    });
  };

  const handleOpenDelete = (id: string) => {
    setDeleteTargetId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    const res = await deletePackageAction(deleteTargetId);
    setIsDeleting(false);

    if (res.success) {
      setPackages((prev) => prev.filter((item) => item.id !== deleteTargetId));
      setDeleteTargetId(null);

      toast({
        title: 'Paket Dihapus',
        description: 'Data paket berhasil dihapus dari sistem.',
      });
    } else {
      toast({
        title: 'Gagal Menghapus',
        description: res.message || 'Data paket tidak dapat dihapus.',
        variant: 'destructive',
      });
    }
  };

  const handleSubmitForm = async (values: PackageFormValues) => {
    const res = await upsertPackageAction(values);

    if (res.success && res.data) {
      const updatedItem = res.data as PackageItem;

      setPackages((prev) => {
        const index = prev.findIndex((pkg) => pkg.id === updatedItem.id);

        if (index !== -1) {
          const newPackages = [...prev];
          newPackages[index] = updatedItem;
          return newPackages;
        } else {
          return [updatedItem, ...prev];
        }
      });

      setIsModalOpen(false);

      toast({
        title: 'Berhasil Disimpan',
        description: res.message || 'Data paket umroh berhasil diperbarui.',
      });

      return { success: true };
    } else {
      toast({
        title: 'Gagal Menyimpan',
        description: res.message || 'Silakan periksa kembali data form Anda.',
        variant: 'destructive',
      });

      return {
        success: false,
        message: res.message || 'Gagal menyimpan data paket.',
      };
    }
  };

  // 🎯 FILTERING MULTI-KRITERIA (SEARCH TEXT + KATEGORI)
  const filteredPackages = packages.filter((pkg) => {
    const matchesSearch = (pkg?.title || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter
      ? pkg.category?.toLowerCase() === categoryFilter.toLowerCase()
      : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manajemen Paket Umroh
          </h1>
          <p className="text-xs text-slate-500">
            Kelola katalog paket, harga dasar, dan e-brochure PDF.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all shadow-xs"
        >
          <Plus className="h-4 w-4" /> Tambah Paket Baru
        </button>
      </div>

      {/* 🎯 1. QUICK STATS OVERVIEW */}
      {!loading && <PackageStats data={packages} />}

      {/* 🎯 2. SEARCH & FILTER DROPDOWN */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul paket..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 bg-white"
            >
              <option value="">-- Semua Kategori --</option>
              <option value="ekonomi">Ekonomi</option>
              <option value="standar">Standar</option>
              <option value="premium">Premium</option>
              <option value="plus">Plus Turki/Lainnya</option>
              <option value="vip">VIP</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat data...
        </div>
      ) : (
        <PackageTable
          data={filteredPackages}
          onEdit={handleOpenEdit}
          onDuplicate={handleOpenDuplicate}
          onDelete={handleOpenDelete}
        />
      )}

      {/* Modal Form */}
      <PackageFormModal
        key={
          selectedPackage?.id || (isModalOpen ? 'modal-open' : 'modal-closed')
        }
        isOpen={isModalOpen}
        initialData={selectedPackage}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitForm}
      />

      {/* Dialog Konfirmasi Hapus */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        isLoading={isDeleting}
        title="Hapus Paket Umroh?"
        description="Paket ini akan dipindahkan ke folder sampah. Anda yakin ingin melanjutkan?"
        confirmLabel="Ya, Hapus Paket"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
