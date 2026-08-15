'use client';

import type { RegistrationItem } from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, Edit, Phone, Trash2, User, Users } from 'lucide-react';

type RegistrationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

interface RegistrationTableProps {
  data: RegistrationItem[];
  onUpdateStatus: (id: string, status: RegistrationStatus) => void;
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

  const getStatusBadgeVariant = (status: RegistrationStatus) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100';
      case 'cancelled':
        return 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 border-b border-slate-200">
            <TableRow>
              <TableHead className="px-4 py-3 font-bold uppercase text-[10px] text-slate-600">
                No. Pendaftaran
              </TableHead>
              <TableHead className="px-4 py-3 font-bold uppercase text-[10px] text-slate-600">
                Jamaah Utama / Rombongan
              </TableHead>
              <TableHead className="px-4 py-3 font-bold uppercase text-[10px] text-slate-600">
                Paket & Kamar
              </TableHead>
              <TableHead className="px-4 py-3 font-bold uppercase text-[10px] text-slate-600">
                Total Biaya
              </TableHead>
              <TableHead className="px-4 py-3 font-bold uppercase text-[10px] text-slate-600">
                Status
              </TableHead>
              <TableHead className="px-4 py-3 font-bold uppercase text-[10px] text-slate-600 text-right">
                Aksi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-slate-700">
            {data.map((item) => {
              const jamaahList = item.jamaah || [];
              const mainJamaah = jamaahList.length > 0 ? jamaahList[0] : null;
              const memberCount = jamaahList.length;

              return (
                <TableRow
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  {/* 1. ID Pendaftaran */}
                  <TableCell className="px-4 py-3 font-bold text-slate-900">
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
                  </TableCell>

                  {/* 2. Nama Jamaah & Jumlah Anggota */}
                  <TableCell className="px-4 py-3">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{mainJamaah?.full_name || 'Tanpa Nama'}</span>
                      {memberCount > 1 ? (
                        <Badge
                          variant="outline"
                          className="bg-amber-100 text-amber-800 text-[10px] font-extrabold border-amber-200 gap-1 px-2 py-0.5"
                        >
                          <Users className="h-3 w-3" />
                          {memberCount} Orang
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-slate-100 text-slate-600 text-[10px] font-semibold gap-1 px-2 py-0.5"
                        >
                          <User className="h-3 w-3" />
                          Individu
                        </Badge>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {mainJamaah?.phone_encrypted || '-'}
                    </div>
                  </TableCell>

                  {/* 3. Paket & Tipe Kamar */}
                  <TableCell className="px-4 py-3">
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
                  </TableCell>

                  {/* 4. Total Biaya */}
                  <TableCell className="px-4 py-3 font-extrabold text-slate-900">
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      maximumFractionDigits: 0,
                    }).format(item.total_amount)}
                  </TableCell>

                  {/* 5. Status Pendaftaran */}
                  <TableCell className="px-4 py-3">
                    <Select
                      value={item.status}
                      onValueChange={(val) =>
                        onUpdateStatus(item.id, val as RegistrationStatus)
                      }
                    >
                      <SelectTrigger
                        className={`w-[120px] h-8 text-[11px] font-bold border rounded-lg ${getStatusBadgeVariant(
                          item.status as RegistrationStatus
                        )}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Disetujui</SelectItem>
                        <SelectItem value="rejected">Ditolak</SelectItem>
                        <SelectItem value="cancelled">Dibatalkan</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>

                  {/* 6. Tombol Aksi */}
                  <TableCell className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(item)}
                        className="h-8 w-8 text-slate-500 hover:text-amber-600 hover:bg-amber-50"
                        title="Edit Data"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(item.id)}
                        className="h-8 w-8 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
