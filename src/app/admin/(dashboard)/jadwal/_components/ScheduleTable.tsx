'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Calendar,
  Clock,
  Edit,
  Eye,
  FileText,
  MoreHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
import Link from 'next/link';

interface ScheduleTableProps {
  data: ScheduleWithPackage[];
  onEdit: (schedule: ScheduleWithPackage) => void;
  onDelete: (schedule: ScheduleWithPackage) => void;
}

export default function ScheduleTable({
  data,
  onEdit,
  onDelete,
}: ScheduleTableProps) {
  const formatRupiah = (val: number | null | undefined) => {
    if (!val) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDaysUntilDeparture = (departureDateStr: string) => {
    if (!departureDateStr) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const departureDate = new Date(departureDateStr);
    departureDate.setHours(0, 0, 0, 0);

    const diffTime = departureDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-2xs text-center space-y-3">
        <Calendar className="h-10 w-10 text-slate-300" />
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">
            Jadwal Tidak Ditemukan
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Coba ubah kata kunci pencarian atau filter status Anda.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider py-3.5 px-4">
                Paket & Keberangkatan
              </TableHead>
              <TableHead className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider py-3.5 px-4">
                Hitung Mundur
              </TableHead>
              <TableHead className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider py-3.5 px-4">
                Harga Kamar
              </TableHead>
              <TableHead className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider py-3.5 px-4">
                Kuota Jamaah
              </TableHead>
              <TableHead className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider py-3.5 px-4">
                Brosur
              </TableHead>
              <TableHead className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider py-3.5 px-4 text-right">
                Aksi Cepat
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-xs">
            {data.map((item) => {
              const booked = item.quota - item.remaining_quota;
              const isFull = item.remaining_quota <= 0;
              const daysLeft = getDaysUntilDeparture(item.departure_date);

              return (
                <TableRow
                  key={item.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <TableCell className="py-3.5 px-4">
                    <div className="space-y-1">
                      <span className="font-extrabold text-slate-900 block">
                        {item.packages?.title || 'Paket Tidak Ditemukan'}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-amber-500" />
                          {formatDate(item.departure_date)} -{' '}
                          {formatDate(item.return_date)}
                        </span>
                        <span>•</span>
                        <span>{item.packages?.duration_days || '-'} Hari</span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    {daysLeft === null ? (
                      <span className="text-slate-400 font-medium">-</span>
                    ) : daysLeft < 0 ? (
                      <Badge
                        variant="outline"
                        className="bg-slate-100 text-slate-500 border-slate-200 text-[10px] font-bold"
                      >
                        Selesai
                      </Badge>
                    ) : daysLeft === 0 ? (
                      <Badge className="bg-emerald-600 text-white text-[10px] font-extrabold animate-pulse">
                        Berangkat Hari Ini
                      </Badge>
                    ) : daysLeft <= 30 ? (
                      <Badge className="bg-amber-500 text-slate-950 hover:bg-amber-600 text-[10px] font-extrabold gap-1">
                        <Clock className="h-3 w-3" />
                        {daysLeft} Hari Lagi
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="bg-slate-100 text-slate-700 text-[10px] font-bold gap-1"
                      >
                        <Clock className="h-3 w-3 text-slate-400" />
                        {daysLeft} Hari Lagi
                      </Badge>
                    )}
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    <div className="space-y-0.5 font-medium text-[11px]">
                      <div>
                        <span className="text-slate-400">Quad:</span>{' '}
                        <span className="font-bold text-slate-800">
                          {formatRupiah(item.price_quad)}
                        </span>
                      </div>
                      {item.price_triple && (
                        <div>
                          <span className="text-slate-400">Triple:</span>{' '}
                          <span className="text-slate-700">
                            {formatRupiah(item.price_triple)}
                          </span>
                        </div>
                      )}
                      {item.price_double && (
                        <div>
                          <span className="text-slate-400">Double:</span>{' '}
                          <span className="text-slate-700">
                            {formatRupiah(item.price_double)}
                          </span>
                        </div>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-bold text-slate-800">
                          {booked} / {item.quota}
                        </span>
                        {isFull ? (
                          <Badge variant="destructive" className="text-[10px]">
                            Penuh
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 text-[10px]"
                          >
                            Sisa {item.remaining_quota}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    {item.ebrochure_url ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 text-[11px] gap-1 font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
                        render={
                          <a
                            href={item.ebrochure_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <FileText className="h-3.5 w-3.5 text-amber-500" />
                            Lihat
                          </a>
                        }
                      />
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">
                        -
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="py-3.5 px-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Menu aksi</span>
                            <MoreHorizontal className="h-4 w-4 text-slate-500" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem
                          className="cursor-pointer"
                          render={
                            <Link href={`/admin/jadwal/${item.id}`}>
                              <Eye className="mr-2 h-4 w-4 text-slate-500" />
                              Detail Jadwal
                            </Link>
                          }
                        />

                        <DropdownMenuItem
                          onClick={() => onEdit(item)}
                          className="cursor-pointer"
                        >
                          <Edit className="mr-2 h-4 w-4 text-amber-600" />
                          Edit Jadwal
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={() => onDelete(item)}
                          className="text-rose-600 focus:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Hapus Jadwal
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
