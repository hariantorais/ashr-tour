'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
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
import {
  CheckCircle2,
  Eye,
  Filter,
  MoreHorizontal,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';

// Type data registrasi yang dikembalikan oleh getRegistrationsByScheduleAction
export interface Registration {
  id: string;
  registration_number: string;
  user_name: string;
  package_name: string;
  room_type: 'quad' | 'triple' | 'double';
  total_amount: number;
  payment_status: 'unpaid' | 'dp_paid' | 'fully_paid' | 'refunded';
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  created_at: string;
}

export interface RegistrationsTabProps {
  data: Registration[];
  schedule?: ScheduleWithPackage;
  scheduleId?: string;
  bookedQuota?: number;
  isFull?: boolean;
  onOpenRegModal?: () => void;
  onEditRegistration?: (registration: Registration) => void;
  onStatusChange?: (id: string, newStatus: string) => void;
  onViewDetail?: (id: string) => void;
}

export default function RegistrationsTab({
  data = [],
  schedule,
  scheduleId,
  bookedQuota,
  isFull = false,
  onOpenRegModal,
  onEditRegistration,
  onStatusChange,
  onViewDetail,
}: RegistrationsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter data yang aman dari undefined
  const filteredData = data.filter((item) => {
    const regNumber = item.registration_number || '';
    const userName = item.user_name || '';
    const packageName = item.package_name || '';

    const matchesSearch =
      regNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      packageName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Helper Badge Status Pendaftaran
  const getRegistrationStatusBadge = (status: Registration['status']) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border-emerald-200">
            Approved
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border-amber-200">
            Pending
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 border-rose-200">
            Rejected
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="outline" className="text-slate-500">
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Helper Badge Status Pembayaran
  const getPaymentStatusBadge = (status: Registration['payment_status']) => {
    switch (status) {
      case 'fully_paid':
        return (
          <Badge className="bg-blue-500/15 text-blue-700 border-blue-200">
            Lunas
          </Badge>
        );
      case 'dp_paid':
        return (
          <Badge className="bg-purple-500/15 text-purple-700 border-purple-200">
            DP Paid
          </Badge>
        );
      case 'unpaid':
        return (
          <Badge variant="outline" className="text-amber-600 border-amber-300">
            Belum Bayar
          </Badge>
        );
      case 'refunded':
        return <Badge variant="secondary">Refunded</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold text-slate-800">
              Data Pendaftaran Jamaah
            </CardTitle>
            <p className="text-xs text-slate-500 mt-1">
              Kelola dan verifikasi status pendaftaran paket umroh. Total{' '}
              <strong className="text-slate-800">{data.length}</strong>{' '}
              pendaftaran.
            </p>
          </div>

          {/* Filter, Search Bar & Tombol Tambah Jamaah */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari No. Registrasi / Nama..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={(val) => setStatusFilter(val ?? 'all')}
            >
              <SelectTrigger className="w-[130px] h-9 text-xs">
                <Filter className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            {/* Tombol Tambah Data Jamaah */}
            {onOpenRegModal && (
              <Button
                disabled={isFull}
                onClick={onOpenRegModal}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-9 gap-1.5 shadow-2xs shrink-0"
              >
                <UserPlus className="h-4 w-4" />
                <span>+ Tambah Jamaah</span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border border-slate-200 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-semibold text-slate-700">
                  No. Registrasi
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                  Pemohon / Jamaah
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                  Paket & Kamar
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                  Total Biaya
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                  Pembayaran
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                  Status
                </TableHead>
                <TableHead className="text-right font-semibold text-slate-700">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-slate-500 text-xs"
                  >
                    Tidak ada data pendaftaran ditemukan.
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((row) => (
                  <TableRow key={row.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-mono text-xs font-bold text-amber-700">
                      {row.registration_number}
                    </TableCell>
                    <TableCell className="font-medium text-slate-800 text-xs">
                      {row.user_name}
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="font-medium text-slate-700">
                        {row.package_name}
                      </div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                        Kamar: {row.room_type}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-800">
                      Rp {(row.total_amount || 0).toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell>
                      {getPaymentStatusBadge(row.payment_status)}
                    </TableCell>
                    <TableCell>
                      {getRegistrationStatusBadge(row.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Buka menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Tindakan</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => onViewDetail?.(row.id)}
                          >
                            <Eye className="mr-2 h-4 w-4 text-slate-500" />
                            Lihat Detail
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => onStatusChange?.(row.id, 'approved')}
                            className="text-emerald-600 focus:text-emerald-700"
                          >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Setujui (Approve)
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onStatusChange?.(row.id, 'rejected')}
                            className="text-rose-600 focus:text-rose-700"
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Tolak (Reject)
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
