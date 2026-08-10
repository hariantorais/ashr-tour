'use client';

import ScheduleFormModal, {
  ScheduleItem,
} from '@/components/admin/jadwal/ScheduleFormModal';
import ScheduleStats from '@/components/admin/jadwal/ScheduleStats'; // 👈 Impor Quick Stats
import ScheduleTable from '@/components/admin/jadwal/ScheduleTable';
import { PackageItem } from '@/components/admin/paket/PackageTable';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import { getPackagesAction } from '@/lib/actions/package.actions';
import {
  deleteScheduleAction,
  getSchedulesAction,
  upsertScheduleAction,
} from '@/lib/actions/schedule.actions';
import { type ScheduleFormValues } from '@/schemas';
import { Filter, Loader2, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AdminJadwalPage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // State Filter Baru
  const [selectedPackageFilter, setSelectedPackageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'past'>(
    'all'
  );

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(
    null
  );

  // Confirm Dialog State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    let isMounted = true;

    async function initData() {
      try {
        const [scheduleData, packageData] = await Promise.all([
          getSchedulesAction(),
          getPackagesAction(),
        ]);

        if (isMounted) {
          setSchedules((scheduleData as ScheduleItem[]) || []);
          setPackages((packageData as PackageItem[]) || []);
        }
      } catch (err) {
        console.error(err);
        toast({
          title: 'Gagal Memuat Data',
          description: 'Gagal mengambil data jadwal atau paket.',
          variant: 'destructive',
        });
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void initData();

    return () => {
      isMounted = false;
    };
  }, [toast]);

  const handleOpenAdd = () => {
    setSelectedSchedule(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ScheduleItem) => {
    setSelectedSchedule(item);
    setIsModalOpen(true);
  };

  // 🎯 FUNGSI DUPLIKAT JADWAL
  const handleOpenDuplicate = (item: ScheduleItem) => {
    // Salin konfigurasi tanpa ID agar dianggap sebagai data baru di Modal
    const duplicatedItem: ScheduleItem = {
      ...item,
      id: '', // Reset ID
      departure_date: '', // Minta admin pilih tanggal baru
      return_date: '',
      remaining_quota: item.quota, // Reset sisa kuota ke penuh
    };

    setSelectedSchedule(duplicatedItem);
    setIsModalOpen(true);

    toast({
      title: 'Duplikat Konfigurasi',
      description: 'Silakan pilih tanggal keberangkatan baru untuk jadwal ini.',
    });
  };

  const handleSubmitForm = async (values: ScheduleFormValues) => {
    const res = await upsertScheduleAction(values);

    if (res.success && res.data) {
      const updatedItem = res.data as ScheduleItem;

      setSchedules((prev) => {
        const index = prev.findIndex((s) => s.id === updatedItem.id);
        if (index !== -1) {
          const next = [...prev];
          next[index] = updatedItem;
          return next;
        } else {
          return [updatedItem, ...prev];
        }
      });

      setIsModalOpen(false);

      toast({
        title: 'Berhasil Disimpan',
        description: res.message || 'Jadwal keberangkatan berhasil disimpan.',
      });

      return { success: true };
    } else {
      toast({
        title: 'Gagal Menyimpan',
        description: res.message || 'Terjadi kesalahan saat menyimpan jadwal.',
        variant: 'destructive',
      });

      return {
        success: false,
        message: res.message || 'Gagal menyimpan data jadwal.',
      };
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    const res = await deleteScheduleAction(deleteTargetId);
    setIsDeleting(false);

    if (res.success) {
      setSchedules((prev) => prev.filter((s) => s.id !== deleteTargetId));
      setDeleteTargetId(null);

      toast({
        title: 'Jadwal Dihapus',
        description: 'Jadwal keberangkatan berhasil dihapus.',
      });
    } else {
      toast({
        title: 'Gagal Menghapus',
        description: res.message || 'Jadwal keberangkatan tidak dapat dihapus.',
        variant: 'destructive',
      });
    }
  };

  // 🎯 LOGIKA FILTERING MULTI-KRITERIA
  const today = new Date().toISOString().split('T')[0];

  const filteredSchedules = schedules.filter((item) => {
    const matchesSearch = (item.packages?.title || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesPackage = selectedPackageFilter
      ? String(item.package_id) === String(selectedPackageFilter)
      : true;

    const itemDepDate = item.departure_date.split('T')[0];
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'upcoming'
          ? itemDepDate >= today
          : itemDepDate < today;

    return matchesSearch && matchesPackage && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Jadwal Keberangkatan
          </h1>
          <p className="text-xs text-slate-500">
            Kelola alokasi kuota jamaah, tanggal berangkat, dan keberangkatan
            paket.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all shadow-xs"
        >
          <Plus className="h-4 w-4" /> Tambah Jadwal Baru
        </button>
      </div>

      {/* 🎯 1. QUICK STATS OVERVIEW */}
      {!loading && <ScheduleStats data={schedules} />}

      {/* 🎯 2. FILTER SEARCH & DROPDOWN */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama paket..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={selectedPackageFilter}
              onChange={(e) => setSelectedPackageFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 bg-white"
            >
              <option value="">-- Semua Paket --</option>
              {packages.map((pkg) => (
                <option key={pkg.id} value={String(pkg.id)}>
                  {pkg.title}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setStatusFilter('all')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter('upcoming')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'upcoming'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Mendatang
            </button>
            <button
              onClick={() => setStatusFilter('past')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'past'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Selesai
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat jadwal keberangkatan...
        </div>
      ) : (
        <ScheduleTable
          data={filteredSchedules}
          onEdit={handleOpenEdit}
          onDuplicate={handleOpenDuplicate}
          onDelete={(id) => setDeleteTargetId(id)}
        />
      )}

      <ScheduleFormModal
        key={
          selectedSchedule?.id || (isModalOpen ? 'modal-open' : 'modal-closed')
        }
        isOpen={isModalOpen}
        initialData={selectedSchedule}
        packageOptions={packages}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        isLoading={isDeleting}
        title="Hapus Jadwal Keberangkatan?"
        description="Jadwal ini akan dihapus dari katalog pendaftaran jamaah."
        confirmLabel="Ya, Hapus Jadwal"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
