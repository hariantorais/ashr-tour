'use client';

import type { RegistrationItem } from '@/lib/actions/registration.actions';
import { Calendar, Edit, Phone, Trash2, User, Users } from 'lucide-react';

interface RegistrationTableProps {
  data: RegistrationItem[];
  onUpdateStatus: (
    id: string,
    status: 'pending' | 'approved' | 'rejected' | 'cancelled'
  ) => void;
  onEdit: (item: RegistrationItem) => void;
  onDelete: (id: string) => void;
}

export default function RegistrationTable({
  data,
  onUpdateStatus,
  onEdit,
  onDelete,
}: RegistrationTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 text-xs">
        Belum ada data pendaftaran jamaah.
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="px-4 py-3">No. Pendaftaran</th>
              <th className="px-4 py-3">Jamaah Utama / Rombongan</th>
              <th className="px-4 py-3">Paket & Kamar</th>
              <th className="px-4 py-3">Total Biaya</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {data.map((item) => {
              const jamaahList = item.jamaah || [];
              const mainJamaah = jamaahList.length > 0 ? jamaahList[0] : null;
              const memberCount = jamaahList.length;

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  {/* 1. ID Pendaftaran */}
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {item.registration_number}
                    <div className="text-[10px] text-slate-400 font-normal">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString(
                            'id-ID',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            }
                          )
                        : '-'}
                    </div>
                  </td>

                  {/* 2. Nama Jamaah & Jumlah Anggota Rombongan */}
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{mainJamaah?.full_name || 'Tanpa Nama'}</span>

                      {/* 👈 Lencana Jumlah Jamaah / Rombongan */}
                      {memberCount > 1 ? (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-200">
                          <Users className="h-3 w-3" />
                          {memberCount} Orang
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                          <User className="h-3 w-3" />
                          Individu
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {mainJamaah?.phone_encrypted || '-'}
                    </div>
                  </td>

                  {/* 3. Paket & Tipe Kamar */}
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">
                      {item.schedules?.packages?.title || 'Paket Umroh'}
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="capitalize bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-medium">
                        Kamar {item.room_type}
                      </span>
                      {item.schedules?.departure_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(
                            item.schedules.departure_date
                          ).toLocaleDateString('id-ID', {
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* 4. Total Biaya */}
                  <td className="px-4 py-3 font-extrabold text-slate-900">
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      maximumFractionDigits: 0,
                    }).format(item.total_amount)}
                  </td>

                  {/* 5. Status Pendaftaran */}
                  <td className="px-4 py-3">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        onUpdateStatus(
                          item.id,
                          e.target.value as
                            'pending' | 'approved' | 'rejected' | 'cancelled'
                        )
                      }
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                        item.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : item.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : item.status === 'cancelled'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Disetujui</option>
                      <option value="rejected">Ditolak</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>
                  </td>

                  {/* 6. Tombol Aksi Edit & Hapus */}
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => onEdit(item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                        title="Edit Data"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                        title="Hapus"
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
