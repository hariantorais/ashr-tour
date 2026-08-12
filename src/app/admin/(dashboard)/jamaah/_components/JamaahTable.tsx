'use client';

import DocumentStatus from '@/components/admin/DocumentStatus';
import { type JamaahDetailItem } from '@/lib/actions/jamaah.actions';
import { validateJamaahDocuments } from '@/lib/validation/document';
import {
  Calendar,
  FileText,
  Layers,
  Loader2,
  Pencil,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import Link from 'next/link';

interface JamaahTableProps {
  data: JamaahDetailItem[];
  loading: boolean;
  searchQuery: string;
  onEdit: (jamaah: JamaahDetailItem) => void;
  onDelete: (id: string, name: string) => void; // Added onDelete callback
}

export default function JamaahTable({
  data,
  loading,
  searchQuery,
  onEdit,
  onDelete,
}: JamaahTableProps) {
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-500" />
        Memuat data jamaah...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-12 text-center text-slate-500 text-xs">
        {searchQuery
          ? 'Tidak ada jamaah yang cocok dengan pencarian.'
          : 'Belum ada data jamaah terdaftar.'}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <th className="py-3.5 px-4">Jamaah</th>
            <th className="py-3.5 px-4">Grup / Pendaftaran</th>
            <th className="py-3.5 px-4">Kontak & Identitas</th>
            <th className="py-3.5 px-4">Paspor</th>
            <th className="py-3.5 px-4">Status Dokumen</th>
            <th className="py-3.5 px-4 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {data.map((jamaah) => {
            const validation = validateJamaahDocuments({
              nik: jamaah.nik,
              passportNumber: jamaah.passport_number,
              passportExpiry: jamaah.passport_expiry,
              ktpUrl: jamaah.ktp_file_url,
              passportUrl: jamaah.passport_file_url,
              photoUrl: jamaah.photo_file_url,
              departureDate: jamaah.registrations?.schedules?.departure_date,
            });

            return (
              <tr
                key={jamaah.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {jamaah.full_name}
                      </div>
                      <div className="text-[11px] text-slate-400 capitalize">
                        {jamaah.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="py-4 px-4">
                  {jamaah.registrations ? (
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200/60">
                        <Layers className="h-3 w-3 text-amber-600" />
                        {jamaah.registrations.registration_number}
                      </span>
                      <div className="text-[11px] text-slate-600 font-medium pl-0.5 truncate max-w-[180px]">
                        {jamaah.registrations.schedules?.packages?.title ||
                          'Paket Umrah'}
                      </div>
                    </div>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                      Master Data Mandiri
                    </span>
                  )}
                </td>

                <td className="py-4 px-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{jamaah.phone || '-'}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      NIK:{' '}
                      <span className="font-medium text-slate-600">
                        {jamaah.nik || '-'}
                      </span>
                    </div>
                  </div>
                </td>

                <td className="py-4 px-4">
                  <div className="space-y-1">
                    <div className="font-medium text-slate-800">
                      {jamaah.passport_number || '-'}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>
                        Exp:{' '}
                        {jamaah.passport_expiry
                          ? new Date(jamaah.passport_expiry).toLocaleDateString(
                              'id-ID',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            )
                          : '-'}
                      </span>
                    </div>
                  </div>
                </td>

                <td className="py-4 px-4">
                  <DocumentStatus validation={validation} />
                </td>

                <td className="py-4 px-4 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(jamaah)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-lg transition-all cursor-pointer"
                      title="Edit Detail Jamaah"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <Link
                      href={`/admin/jamaah/${jamaah.id}/dokumen`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] rounded-lg transition-all border border-amber-200/60 cursor-pointer"
                      title="Kelola Dokumen KTP, Paspor & Foto"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Dokumen</span>
                    </Link>

                    {/* Tombol Hapus */}
                    <button
                      type="button"
                      onClick={() => onDelete(jamaah.id, jamaah.full_name)}
                      className="inline-flex items-center p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all border border-rose-200/60 cursor-pointer"
                      title="Hapus Jamaah"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
