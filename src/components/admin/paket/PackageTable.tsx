'use client';

import {
  getPackagesAction,
  type PackageItem,
} from '@/lib/actions/package.actions';
import { useQuery } from '@tanstack/react-query';
import { Edit3, Trash2 } from 'lucide-react';

interface PackageTableProps {
  searchQuery: string;
  onEdit: (pkg: PackageItem) => void;
  onDelete: (id: string, title: string) => void;
}

export default function PackageTable({
  searchQuery,
  onEdit,
  onDelete,
}: PackageTableProps) {
  // Query terisolasi langsung di level tabel
  const {
    data: packages = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['packages'],
    queryFn: () => getPackagesAction(),
  });

  const filteredPackages = packages.filter(
    (pkg) =>
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100">
        Memuat data paket...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-12 text-center text-xs text-rose-500 bg-rose-50 rounded-2xl border border-rose-100 font-medium">
        Gagal mengambil data paket. Silakan muat ulang halaman.
      </div>
    );
  }

  if (filteredPackages.length === 0) {
    return (
      <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100 text-xs">
        Belum ada data paket umrah.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold">
              <th className="p-4">Nama Paket</th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Durasi</th>
              <th className="p-4">Harga Dasar</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredPackages.map((pkg) => (
              <tr
                key={pkg.id}
                className="hover:bg-slate-50/50 transition-colors"
              >
                <td className="p-4 font-bold text-slate-900">{pkg.title}</td>
                <td className="p-4">
                  <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200/60 rounded-lg text-[11px] font-bold">
                    {pkg.category}
                  </span>
                </td>
                <td className="p-4 font-medium">{pkg.duration_days} Hari</td>
                <td className="p-4 font-bold text-slate-900">
                  Rp {pkg.base_price.toLocaleString('id-ID')}
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(pkg)}
                      className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(pkg.id, pkg.title)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
