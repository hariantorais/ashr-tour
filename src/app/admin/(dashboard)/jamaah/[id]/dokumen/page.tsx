'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Pencil, User } from 'lucide-react';
import Link from 'next/link';
import { use, useState } from 'react';

import DocumentUploadCard from '@/app/admin/(dashboard)/jamaah/[id]/dokumen/_components/DocumentUploadCard';
import JamaahFormModal from '@/app/admin/(dashboard)/jamaah/_components/JamaahFormModal';
import DocumentStatus from '@/components/admin/DocumentStatus';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { validateJamaahDocuments } from '@/lib/validation/document';

import {
  getJamaahByIdAction,
  updateJamaahAction,
} from '../../_lib/jamaah.actions';
import { type JamaahFormValues } from '../../_lib/jamaah.schema';

export default function AdminJamaahDokumenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: jamaahId } = use(params);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Fetch Detail Jamaah
  const {
    data: jamaah,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['jamaah-detail', jamaahId],
    queryFn: async () => {
      if (!jamaahId) throw new Error('ID Jamaah tidak valid');
      const data = await getJamaahByIdAction(jamaahId);
      return data;
    },
    enabled: !!jamaahId,
  });

  // Mutasi Edit Jamaah
  const editMutation = useMutation({
    mutationFn: async (values: JamaahFormValues) => {
      const res = await updateJamaahAction(values);
      if (!res.success) {
        throw new Error(res.message);
      }
      return res;
    },
    onSuccess: async (res) => {
      setIsEditModalOpen(false);
      toast({
        title: 'Berhasil',
        description: res.message || 'Data jamaah berhasil diperbarui.',
      });
      // 🔑 MEMAKSA TANSTACK QUERY UNTUK REFRETCH ULANG DATA DARI SERVER
      await queryClient.invalidateQueries({
        queryKey: ['jamaah-detail', jamaahId],
      });
      await queryClient.invalidateQueries({ queryKey: ['jamaah-list'] });
      await refetch();
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal Memperbarui',
        description: err.message || 'Terjadi kesalahan sistem.',
        variant: 'destructive',
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-16 text-center text-slate-400 space-y-3">
        <Loader2 className="h-7 w-7 animate-spin mx-auto text-amber-500" />
        <p className="text-xs font-semibold tracking-wide">
          Memuat data berkas dokumen jamaah...
        </p>
      </div>
    );
  }

  if (!jamaah) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs">
        Data jamaah tidak ditemukan.
        <div className="mt-4">
          <Link
            href="/admin/jamaah"
            className="text-amber-600 font-bold underline"
          >
            Kembali ke Data Jamaah
          </Link>
        </div>
      </div>
    );
  }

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
    <div className="space-y-6">
      {/* Header & Back Button */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/jamaah"
          className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kelola Dokumen Jamaah
          </h1>
          <p className="text-xs text-slate-500">
            Unggah dan periksa kelengkapan KTP, Paspor, dan Pasfoto 4x6 jamaah.
          </p>
        </div>
      </div>

      {/* Ringkasan Profil Jamaah + Tombol Edit */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-100 text-slate-700 rounded-2xl">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-base text-slate-900">
                {jamaah.full_name}
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
                className="h-7 px-2.5 text-[11px] font-bold text-slate-700 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
              >
                <Pencil className="h-3 w-3 mr-1 text-slate-500" />
                Edit Profil
              </Button>
            </div>
            <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 mt-0.5 font-mono">
              <span>
                NIK: <strong>{jamaah.nik || '-'}</strong>
              </span>
              <span>
                No. Paspor: <strong>{jamaah.passport_number || '-'}</strong>
              </span>
              <span>
                Exp Paspor:{' '}
                <strong>
                  {jamaah.passport_expiry
                    ? new Date(jamaah.passport_expiry).toLocaleDateString(
                        'id-ID'
                      )
                    : '-'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Progress Kelengkapan Dokumen */}
        <div className="w-full md:w-64 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <DocumentStatus validation={validation} showDetails />
        </div>
      </div>

      {/* Grid Multi-Upload Dokumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
        <DocumentUploadCard
          jamaahId={jamaah.id}
          docType="ktp"
          title="Kartu Tanda Penduduk (KTP)"
          description="Scan/Foto KTP asli jelas dan tidak buram."
          currentUrl={jamaah.ktp_file_url}
          onSuccess={() => refetch()}
        />

        <DocumentUploadCard
          jamaahId={jamaah.id}
          docType="passport"
          title="Paspor RI"
          description="Halaman identitas paspor (Masa berlaku min. 6 bulan)."
          currentUrl={jamaah.passport_file_url}
          onSuccess={() => refetch()}
        />

        <DocumentUploadCard
          jamaahId={jamaah.id}
          docType="photo"
          title="Pasfoto 4x6"
          description="Foto latar putih, fokus wajah 80%."
          currentUrl={jamaah.photo_file_url}
          onSuccess={() => refetch()}
        />
      </div>

      {/* Modal Edit Data Jamaah */}
      <JamaahFormModal
        isOpen={isEditModalOpen}
        initialData={jamaah}
        isLoading={editMutation.isPending}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={async (values) => {
          await editMutation.mutateAsync(values);
        }}
      />
    </div>
  );
}
