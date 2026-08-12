'use client';

import ConfirmDialog from '@/components/ui/ConfirmDialog'; // Adjust path sesuai lokasi ConfirmDialog
import {
  deleteJamaahDocumentAction,
  uploadJamaahDocumentAction,
  type DocumentType,
} from '@/lib/actions/jamaah-documents.actions';
import {
  CheckCircle,
  Eye,
  FileText,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface DocumentUploadCardProps {
  jamaahId: string;
  docType: DocumentType;
  title: string;
  description: string;
  currentUrl?: string | null;
  onSuccess: () => void;
}

export default function DocumentUploadCard({
  jamaahId,
  docType,
  title,
  description,
  currentUrl,
  onSuccess,
}: DocumentUploadCardProps) {
  const [loading, setLoading] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    const res = await uploadJamaahDocumentAction(jamaahId, docType, formData);
    setLoading(false);

    if (res.success) {
      onSuccess();
    } else {
      alert(res.message);
    }
  };

  const confirmDelete = async () => {
    setLoading(true);
    const res = await deleteJamaahDocumentAction(jamaahId, docType);
    setLoading(false);
    setShowDeleteModal(false);

    if (res.success) {
      onSuccess();
    } else {
      alert(res.message);
    }
  };

  const isPdf = currentUrl?.toLowerCase().includes('.pdf');

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">{title}</h3>
            <p className="text-[11px] text-slate-500">{description}</p>
          </div>
          {currentUrl ? (
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle className="h-3 w-3" /> Terunggah
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
              Belum Ada File
            </span>
          )}
        </div>

        {/* Box Upload / Preview */}
        <div className="mt-3 relative">
          {currentUrl ? (
            <div className="relative group border border-slate-200 rounded-xl overflow-hidden bg-slate-50 h-36 flex items-center justify-center">
              {isPdf ? (
                <div className="text-center p-4">
                  <FileText className="h-10 w-10 text-rose-500 mx-auto mb-1" />
                  <span className="text-[10px] font-semibold text-slate-600 block">
                    Dokumen Format PDF
                  </span>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentUrl}
                  alt={title}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                />
              )}

              {/* Overlay Tombol Aksi Preview & Delete */}
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="p-2 bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                  title="Lihat Dokumen"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  disabled={loading}
                  className="p-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-all cursor-pointer"
                  title="Hapus Dokumen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <label className="border-2 border-dashed border-slate-200 hover:border-amber-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50 hover:bg-amber-50/20 text-center">
              <Upload className="h-6 w-6 text-slate-400 mb-2" />
              <span className="text-xs font-bold text-slate-700">
                Klik / Seret File Ke Sini
              </span>
              <span className="text-[10px] text-slate-400 mt-1">
                PNG, JPG, JPEG atau PDF (Max 5MB)
              </span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, application/pdf"
                onChange={handleFileChange}
                disabled={loading}
                className="hidden"
              />
            </label>
          )}

          {loading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-xs rounded-xl flex items-center justify-center text-xs font-bold text-slate-700 gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
              Memproses...
            </div>
          )}
        </div>
      </div>

      {/* Modal Preview File */}
      {showPreviewModal && currentUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h4 className="font-bold text-sm text-slate-900">
                Preview: {title}
              </h4>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="text-slate-400 hover:text-slate-900 p-1 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative min-h-[300px] max-h-[70vh] overflow-auto flex items-center justify-center bg-slate-100 rounded-xl p-2">
              {isPdf ? (
                <iframe
                  src={currentUrl}
                  className="w-full h-[60vh] rounded-lg"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentUrl}
                  alt={title}
                  className="object-contain max-h-[60vh] rounded-lg mx-auto"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Menggunakan Komponen ConfirmDialog Reusable */}
      <ConfirmDialog
        isOpen={showDeleteModal}
        title={`Hapus Berkas ${title}?`}
        description="Berkas yang dihapus dari Supabase Storage tidak dapat dikembalikan lagi."
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        variant="danger"
        isLoading={loading}
        onConfirm={confirmDelete}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
