'use client';

import DocumentUploadCard from '@/app/admin/(dashboard)/jamaah/_components/DocumentUploadCard';
import DocumentStatus from '@/components/admin/DocumentStatus';
import {
  getJamaahByIdAction,
  type JamaahDetailItem,
} from '@/lib/actions/jamaah.actions';
import { validateJamaahDocuments } from '@/lib/validation/document';
import { ArrowLeft, Loader2, User } from 'lucide-react';
import Link from 'next/link';
import { use, useCallback, useEffect, useState } from 'react';

export default function AdminJamaahDokumenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: jamaahId } = use(params);

  const [jamaah, setJamaah] = useState<JamaahDetailItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper untuk fetch/refresh data jamaah setelah upload/delete
  const fetchJamaahDetail = useCallback(async () => {
    if (!jamaahId) return;
    try {
      const data = await getJamaahByIdAction(jamaahId);
      setJamaah(data);
    } catch (err) {
      console.error('Error fetching jamaah detail:', err);
    } finally {
      setLoading(false);
    }
  }, [jamaahId]);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!jamaahId) return;
      try {
        const data = await getJamaahByIdAction(jamaahId);
        if (isMounted) {
          setJamaah(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading jamaah data:', err);
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [jamaahId]);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-500" />
        Memuat data berkas dokumen jamaah...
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
    nik: jamaah.nik_encrypted,
    passportNumber: jamaah.passport_number_encrypted,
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

      {/* Ringkasan Profil Jamaah */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-100 text-slate-700 rounded-2xl">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-base text-slate-900">
              {jamaah.full_name}
            </h2>
            <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 mt-0.5">
              <span>
                NIK: <strong>{jamaah.nik_encrypted || '-'}</strong>
              </span>
              <span>
                No. Paspor:{' '}
                <strong>{jamaah.passport_number_encrypted || '-'}</strong>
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DocumentUploadCard
          jamaahId={jamaah.id}
          docType="ktp"
          title="Kartu Tanda Penduduk (KTP)"
          description="Scan/Foto KTP asli jelas dan tidak buram."
          currentUrl={jamaah.ktp_file_url}
          onSuccess={fetchJamaahDetail}
        />

        <DocumentUploadCard
          jamaahId={jamaah.id}
          docType="passport"
          title="Paspor RI"
          description="Halaman identitas paspor (Masa berlaku min. 6 bulan)."
          currentUrl={jamaah.passport_file_url}
          onSuccess={fetchJamaahDetail}
        />

        <DocumentUploadCard
          jamaahId={jamaah.id}
          docType="photo"
          title="Pasfoto 4x6"
          description="Foto latar putih, fokus wajah 80%."
          currentUrl={jamaah.photo_file_url}
          onSuccess={fetchJamaahDetail}
        />
      </div>
    </div>
  );
}
