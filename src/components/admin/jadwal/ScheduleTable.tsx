'use client';

import { Bed, Calendar, Copy, Edit2, Trash2, Users } from 'lucide-react';
import { ScheduleItem } from './ScheduleFormModal';

interface ScheduleTableProps {
  data: ScheduleItem[];
  onEdit: (item: ScheduleItem) => void;
  onDuplicate: (item: ScheduleItem) => void; // 👈 Fitur Duplikat
  onDelete: (id: string) => void;
}

export default function ScheduleTable({
  data,
  onEdit,
  onDuplicate,
  onDelete,
}: ScheduleTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-xs text-slate-400 text-xs">
        Tidak ada data jadwal yang sesuai dengan filter.
      </div>
    );
  }

  const formatRupiah = (val?: number | null) => {
    if (!val) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // 🎯 Status Badge Otomatis
  const getStatusBadge = (departureDateStr: string, remainingQuota: number) => {
    const today = new Date().toISOString().split('T')[0];
    const depDate = departureDateStr.split('T')[0];

    if (remainingQuota <= 0) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">
          Penuh
        </span>
      );
    }

    if (depDate < today) {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
          Selesai
        </span>
      );
    }

    return (
      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
        Buka
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Paket Umroh</th>
              <th className="p-4">Tanggal Keberangkatan</th>
              <th className="p-4">Sisa Kuota</th>
              <th className="p-4">Opsi Harga Kamar</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {data.map((item) => {
              const total = item.quota || 1;
              const remaining = item.remaining_quota ?? total;
              const booked = Math.max(0, total - remaining);
              const percentage = Math.min(
                100,
                Math.round((booked / total) * 100)
              );

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-4">
                    <div className="font-bold text-slate-900">
                      {item.packages?.title || 'Paket Tanpa Judul'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {item.packages?.duration_days} Hari •{' '}
                      {item.packages?.category}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
                      <Calendar className="h-3.5 w-3.5 text-amber-500" />
                      {new Date(item.departure_date).toLocaleDateString(
                        'id-ID',
                        {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        }
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      s/d{' '}
                      {new Date(item.return_date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </td>
                  <td className="p-4 w-44">
                    <div className="flex justify-between items-center text-[11px] mb-1">
                      <span className="font-semibold text-slate-700 flex items-center gap-1">
                        <Users className="h-3 w-3 text-slate-400" /> {remaining}
                        /{total} Sisa
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          percentage >= 100
                            ? 'bg-red-500'
                            : percentage >= 80
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </td>
                  {/* Breakdown Harga Kamar */}
                  <td className="p-4">
                    <div className="space-y-0.5 text-[11px]">
                      <div className="font-bold text-slate-900 flex items-center gap-1">
                        <Bed className="h-3 w-3 text-amber-500" /> Quad:{' '}
                        {formatRupiah(item.price_quad)}
                      </div>
                      <div className="text-slate-500">
                        Trip: {formatRupiah(item.price_triple)} | Dbl:{' '}
                        {formatRupiah(item.price_double)}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {getStatusBadge(item.departure_date, remaining)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onDuplicate(item)}
                        className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all cursor-pointer"
                        title="Duplikat Konfigurasi Jadwal"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onEdit(item)}
                        className="p-2 rounded-xl text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                        title="Edit Jadwal"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        className="p-2 rounded-xl text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                        title="Hapus Jadwal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
