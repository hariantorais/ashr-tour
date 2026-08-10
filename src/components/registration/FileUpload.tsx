'use client';

import { uploadJamaahDocument } from '@/lib/storage/upload';
import {
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { useState } from 'react';

interface FileUploadProps {
  label: string;
  folderType?: 'ktp' | 'passport';
  required?: boolean;
  accept?: string;
  maxSizeMB?: number;
  onUploadSuccess: (filePath: string) => void;
  error?: string;
}

export default function FileUpload({
  label,
  folderType = 'ktp',
  required = false,
  accept = 'image/jpeg,image/png,application/pdf',
  maxSizeMB = 2,
  onUploadSuccess,
  error,
}: FileUploadProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMB * 1024 * 1024) {
      setUploadError(`Ukuran file maksimal ${maxSizeMB}MB`);
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setFileName(file.name);

    // Upload Asli ke Supabase Storage (Private Bucket)
    const result = await uploadJamaahDocument(file, folderType);
    setIsUploading(false);

    if (result.success && result.filePath) {
      onUploadSuccess(result.filePath);
    } else {
      setUploadError(result.error || 'Gagal mengunggah dokumen');
      setFileName(null);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <label className="block text-sm font-bold text-secondary">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <span className="inline-flex items-center gap-1 text-[11px] text-green-700 font-semibold bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
          <ShieldCheck className="h-3 w-3 text-green-600" /> Storage Private
          Encrypted
        </span>
      </div>

      <div className="relative border-2 border-dashed border-gray-300 hover:border-primary rounded-xl p-4 text-center transition-colors bg-offwhite cursor-pointer">
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        <div className="flex flex-col items-center justify-center space-y-2">
          {isUploading ? (
            <div className="flex items-center gap-2 text-primary font-semibold text-xs">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
              <span>Mengunggah dokumen ke Private Bucket...</span>
            </div>
          ) : fileName ? (
            <div className="flex items-center gap-2 text-green-700 font-semibold text-sm">
              <CheckCircle2 className="h-5 w-5" />
              <span className="truncate max-w-xs">{fileName} (Tersimpan)</span>
            </div>
          ) : (
            <>
              <UploadCloud className="h-8 w-8 text-primary" />
              <p className="text-xs text-gray-600">
                <span className="font-bold text-secondary">
                  Klik untuk unggah
                </span>{' '}
                atau seret file ke sini
              </p>
              <p className="text-[10px] text-gray-400">
                Format JPG/PNG/PDF (Maks. {maxSizeMB}MB)
              </p>
            </>
          )}
        </div>
      </div>

      {(error || uploadError) && (
        <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
          <AlertCircle className="h-3.5 w-3.5" /> {error || uploadError}
        </p>
      )}
    </div>
  );
}
