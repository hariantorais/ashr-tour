'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle,
  Eye,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

import {
  deleteJamaahDocumentAction,
  getDocumentSignedUrlAction,
  uploadJamaahDocumentAction,
  type DocumentType,
} from '@/app/admin/(dashboard)/jamaah/_lib/jamaah-documents.actions';

interface DocumentUploadCardProps {
  jamaahId: string;
  docType: DocumentType;
  title: string;
  description: string;
  currentUrl?: string | null;
  onSuccess?: () => void;
}

// Map Rasio Aspek Berkas Berdasarkan Tipe Dokumen
const ASPECT_RATIO_CLASSES: Record<DocumentType, string> = {
  ktp: 'aspect-[85/54] min-h-[160px]', // Horizontal ID Card Standard (KTP)
  passport: 'aspect-[3/2] min-h-[160px]', // Horizontal Passport Spread
  photo: 'aspect-[3/4] max-w-[200px] mx-auto min-h-[220px]', // Vertical Passport Photo 4x6
};

export default function DocumentUploadCard({
  jamaahId,
  docType,
  title,
  description,
  currentUrl,
  onSuccess,
}: DocumentUploadCardProps) {
  const queryClient = useQueryClient();
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // State Signed URL dari Private Bucket
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  // Resolve Signed URL secara Asinkron
  useEffect(() => {
    if (!currentUrl) {
      return;
    }

    let isMounted = true;

    getDocumentSignedUrlAction(currentUrl)
      .then((url) => {
        if (isMounted) setSignedUrl(url);
      })
      .catch((err) => {
        console.error('Failed to resolve signed URL:', err);
        if (isMounted) setSignedUrl(null);
      });

    return () => {
      isMounted = false;
    };
  }, [currentUrl]);

  // Derived state untuk preview & loading URL
  const displayUrl = currentUrl ? signedUrl : null;
  const isResolvingUrl = Boolean(currentUrl && !signedUrl);

  // Mutation Upload Dokumen
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await uploadJamaahDocumentAction(jamaahId, docType, formData);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jamaah-detail', jamaahId] });
      queryClient.invalidateQueries({ queryKey: ['jamaah-list'] });
      if (onSuccess) onSuccess();
    },
    onError: (err: Error) => {
      alert(err.message);
    },
  });

  // Mutation Hapus Dokumen
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await deleteJamaahDocumentAction(jamaahId, docType);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: () => {
      setShowDeleteModal(false);
      setSignedUrl(null);
      queryClient.invalidateQueries({ queryKey: ['jamaah-detail', jamaahId] });
      queryClient.invalidateQueries({ queryKey: ['jamaah-list'] });
      if (onSuccess) onSuccess();
    },
    onError: (err: Error) => {
      setShowDeleteModal(false);
      alert(err.message);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append('file', file);
    uploadMutation.mutate(formData);
  };

  const isPdf = currentUrl?.toLowerCase().includes('.pdf');
  const isLoading =
    uploadMutation.isPending || deleteMutation.isPending || isResolvingUrl;

  const aspectRatioClass = ASPECT_RATIO_CLASSES[docType] || 'aspect-[4/3]';

  return (
    <Card className="rounded-2xl shadow-xs border-slate-200 flex flex-col justify-between h-full bg-white transition-all hover:shadow-sm">
      <CardHeader className="p-4 pb-3 flex flex-row items-start justify-between space-y-0 gap-2">
        <div>
          <CardTitle className="text-sm font-bold text-slate-900">
            {title}
          </CardTitle>
          <CardDescription className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            {description}
          </CardDescription>
        </div>
        {currentUrl ? (
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1 text-[10px] font-bold shrink-0"
          >
            <CheckCircle className="h-3 w-3" /> Terunggah
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold shrink-0"
          >
            Belum Ada
          </Badge>
        )}
      </CardHeader>

      <CardContent className="p-4 pt-0 flex-1 flex flex-col justify-center">
        <div className="relative w-full">
          {displayUrl ? (
            <div
              className={cn(
                'relative group border border-slate-200 rounded-xl overflow-hidden bg-slate-100 w-full transition-all shadow-inner',
                aspectRatioClass
              )}
            >
              {isPdf ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-slate-50">
                  <FileText className="h-10 w-10 text-rose-500 mb-1" />
                  <span className="text-[11px] font-semibold text-slate-700 block">
                    Dokumen Format PDF
                  </span>
                </div>
              ) : (
                <Image
                  src={displayUrl}
                  alt={title}
                  fill
                  className={cn(
                    'transition-transform duration-300 group-hover:scale-105',
                    docType === 'photo'
                      ? 'object-cover'
                      : 'object-contain bg-slate-950/5'
                  )}
                  unoptimized
                />
              )}

              {/* Overlay Tombol Aksi */}
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 z-10 backdrop-blur-[2px]">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={() => setShowPreviewModal(true)}
                  className="h-9 w-9 cursor-pointer rounded-lg bg-white/90 hover:bg-white text-slate-800 shadow-sm"
                >
                  <Eye className="h-4 w-4" />
                  <span className="sr-only">Lihat Dokumen</span>
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={() => setShowDeleteModal(true)}
                  disabled={isLoading}
                  className="h-9 w-9 cursor-pointer rounded-lg shadow-sm"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Hapus Dokumen</span>
                </Button>
              </div>
            </div>
          ) : (
            <label
              className={cn(
                'border-2 border-dashed border-slate-200 hover:border-amber-500 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50/50 hover:bg-amber-50/20 text-center w-full',
                aspectRatioClass
              )}
            >
              <div className="p-3 bg-white rounded-full border border-slate-200 shadow-2xs mb-2">
                <Upload className="h-5 w-5 text-amber-600" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Unggah {title}
              </span>
              <span className="text-[10px] text-slate-400 mt-1 max-w-[180px]">
                PNG, JPG, JPEG atau PDF (Max 5MB)
              </span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, application/pdf"
                onChange={handleFileChange}
                disabled={isLoading}
                className="hidden"
              />
            </label>
          )}

          {isLoading && (
            <div className="absolute inset-0 bg-white/85 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-xs font-bold text-slate-800 gap-2 z-20">
              <Loader2 className="h-5 w-5 animate-spin text-amber-500" />
              <span>Memproses Berkas...</span>
            </div>
          )}
        </div>
      </CardContent>

      {/* Modal Preview File Dialog */}
      <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Preview: {title}
            </DialogTitle>
          </DialogHeader>
          <div className="relative min-h-[350px] max-h-[75vh] overflow-auto flex items-center justify-center bg-slate-950/5 rounded-xl p-4 border border-slate-200">
            {isPdf ? (
              <iframe
                src={displayUrl || ''}
                className="w-full h-[65vh] rounded-lg border-0"
              />
            ) : (
              <Image
                src={displayUrl || ''}
                alt={title}
                width={1000}
                height={800}
                className="object-contain max-h-[65vh] rounded-lg mx-auto shadow-sm"
                unoptimized
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus Dokumen */}
      <ConfirmDialog
        isOpen={showDeleteModal}
        title={`Hapus Berkas ${title}?`}
        description="Berkas yang dihapus dari Private Storage tidak dapat dikembalikan lagi."
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        variant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onClose={() => setShowDeleteModal(false)}
      />
    </Card>
  );
}
