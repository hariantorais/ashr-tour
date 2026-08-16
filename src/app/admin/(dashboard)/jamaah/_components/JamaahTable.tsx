'use client';

import { type JamaahDetailItem } from '@/app/admin/(dashboard)/jamaah/_lib/jamaah.actions';
import DocumentStatus from '@/components/admin/DocumentStatus';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { validateJamaahDocuments } from '@/lib/validation/document';
import {
  Calendar,
  CreditCard,
  Layers,
  Loader2,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';

interface JamaahTableProps {
  data: JamaahDetailItem[];
  loading: boolean;
  searchQuery: string;
  onEdit: (jamaah: JamaahDetailItem) => void;
  onDelete: (id: string, name: string) => void;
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
      <div className="p-16 text-center text-slate-500 space-y-3">
        <Loader2 className="h-7 w-7 animate-spin mx-auto text-amber-500" />
        <p className="text-xs font-semibold tracking-wide">
          Memuat data jamaah...
        </p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-16 text-center text-slate-400 text-xs font-medium">
        {searchQuery
          ? 'Tidak ada data jamaah yang cocok dengan kata kunci pencarian.'
          : 'Belum ada data jamaah terdaftar dalam sistem.'}
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="overflow-x-auto">
      <Table className="text-xs">
        <TableHeader className="bg-slate-50/80 border-b border-slate-200/80">
          <TableRow className="hover:bg-transparent">
            <TableHead className="py-3.5 px-4 font-bold uppercase text-[10px] text-slate-600 tracking-wider">
              Jamaah
            </TableHead>
            <TableHead className="py-3.5 px-4 font-bold uppercase text-[10px] text-slate-600 tracking-wider">
              Pendaftaran & Paket
            </TableHead>
            <TableHead className="py-3.5 px-4 font-bold uppercase text-[10px] text-slate-600 tracking-wider">
              Identitas & Kontak
            </TableHead>
            <TableHead className="py-3.5 px-4 font-bold uppercase text-[10px] text-slate-600 tracking-wider">
              Paspor
            </TableHead>
            <TableHead className="py-3.5 px-4 font-bold uppercase text-[10px] text-slate-600 tracking-wider">
              Status Berkas
            </TableHead>
            <TableHead className="py-3.5 px-4 font-bold uppercase text-[10px] text-slate-600 text-center tracking-wider">
              Aksi
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody className="divide-y divide-slate-100 text-slate-700">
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

            const isMale = jamaah.gender === 'L';

            return (
              <TableRow
                key={jamaah.id}
                className="hover:bg-slate-50/80 transition-colors group"
              >
                {/* 1. Profil Jamaah */}
                <TableCell className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs ${
                        isMale
                          ? 'bg-blue-50 text-blue-700 border border-blue-200/60'
                          : 'bg-rose-50 text-rose-700 border border-rose-200/60'
                      }`}
                    >
                      {getInitials(jamaah.full_name)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs group-hover:text-amber-600 transition-colors">
                        {jamaah.full_name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge
                          variant="outline"
                          className={`text-[9px] font-extrabold px-1.5 py-0 border-0 ${
                            isMale
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isMale ? 'Laki-laki' : 'Perempuan'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* 2. Pendaftaran & Paket */}
                <TableCell className="py-3.5 px-4">
                  {jamaah.registrations ? (
                    <div className="space-y-1">
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-900 border-amber-200/80 text-[10px] font-bold gap-1 px-2 py-0.5"
                      >
                        <Layers className="h-3 w-3 text-amber-600" />
                        {jamaah.registrations.registration_number}
                      </Badge>
                      <div className="text-[11px] text-slate-600 font-medium truncate max-w-[170px] pl-0.5">
                        {jamaah.registrations.schedules?.packages?.title ||
                          'Paket Umrah'}
                      </div>
                    </div>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-semibold"
                    >
                      Master Data Mandiri
                    </Badge>
                  )}
                </TableCell>

                {/* 3. Identitas & Kontak */}
                <TableCell className="py-3.5 px-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
                      <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{jamaah.phone || '-'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                      <CreditCard className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>NIK: {jamaah.nik || '-'}</span>
                    </div>
                  </div>
                </TableCell>

                {/* 4. Paspor */}
                <TableCell className="py-3.5 px-4">
                  <div className="space-y-1">
                    <div className="font-bold font-mono text-slate-800">
                      {jamaah.passport_number || '-'}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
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
                </TableCell>

                {/* 5. Status Berkas (Bisa diklik untuk mengarah ke halaman dokumen) */}
                <TableCell className="py-3.5 px-4">
                  <Link
                    href={`/admin/jamaah/${jamaah.id}/dokumen`}
                    className="inline-block transition-transform hover:scale-105 cursor-pointer"
                    title="Klik untuk kelola dokumen KTP, Paspor & Foto"
                  >
                    <DocumentStatus validation={validation} />
                  </Link>
                </TableCell>

                {/* 6. Aksi (Tombol Dokumen dihilangkan, sisa Edit & Hapus) */}
                <TableCell className="py-3.5 px-4 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(jamaah)}
                      className="h-7 px-2.5 text-[11px] font-bold text-slate-700 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                      title="Edit Detail Jamaah"
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1 text-slate-500" />
                      Edit
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(jamaah.id, jamaah.full_name)}
                      className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Hapus Jamaah"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="sr-only">Hapus {jamaah.full_name}</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
