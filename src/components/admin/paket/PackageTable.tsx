'use client';

import {
  Clock,
  Copy,
  Edit2,
  ExternalLink,
  FileText,
  Trash2,
} from 'lucide-react';

export interface PackageItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  duration_days: number;
  base_price: number;
  description?: string | null;
  ebrochure_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

interface PackageTableProps {
  data: PackageItem[];
  onEdit: (item: PackageItem) => void;
  onDuplicate: (item: PackageItem) => void;
  onDelete: (id: string) => void;
}

export default function PackageTable({
  data,
  onEdit,
  onDuplicate,
  onDelete,
}: PackageTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-xs text-slate-400 text-xs">
        Tidak ada data paket yang ditemukan.
      </div>
    );
  }

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getCategoryBadge = (category: string) => {
    const cat = category.toLowerCase();
    switch (cat) {
      case 'vip':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            VIP
          </span>
        );
      case 'premium':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            Premium
          </span>
        );
      case 'plus':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Plus
          </span>
        );
      case 'standar':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Standar
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Ekonomi
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Paket Umroh</th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Durasi Hari</th>
              <th className="p-4">Harga Dasar</th>
              <th className="p-4">E-Brochure</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {data.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/50 transition-colors"
              >
                <td className="p-4">
                  <div className="font-bold text-slate-900">{item.title}</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    /{item.slug}
                  </div>
                </td>
                <td className="p-4">{getCategoryBadge(item.category)}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {item.duration_days} Hari
                  </div>
                </td>
                <td className="p-4 font-bold text-slate-900">
                  {formatRupiah(item.base_price)}
                </td>
                <td className="p-4">
                  {item.ebrochure_url ? (
                    <a
                      href={item.ebrochure_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 hover:text-amber-700 hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" /> PDF Brosur{' '}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">
                      Belum ada
                    </span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onDuplicate(item)}
                      className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all cursor-pointer"
                      title="Duplikat Master Paket"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 rounded-xl text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                      title="Edit Paket"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-2 rounded-xl text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                      title="Hapus Paket"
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
