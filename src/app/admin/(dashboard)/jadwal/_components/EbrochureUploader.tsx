'use client';

import { Button } from '@/components/ui/button';
import { ImagePlus, X } from 'lucide-react';
import Image from 'next/image';

interface EbrochureUploaderProps {
  previewUrl: string | null;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}

export function EbrochureUploader({
  previewUrl,
  onFileSelect,
  onClear,
}: EbrochureUploaderProps) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-bold text-slate-700">
        Brosur Flyer Promo (Gambar PNG/JPG)
      </label>
      {previewUrl ? (
        <div className="relative group border border-slate-200 h-36 rounded-xl overflow-hidden w-full">
          <Image
            src={previewUrl}
            alt="Preview Brosur Jadwal"
            fill
            sizes="(max-width: 768px) 100vw, 500px"
            className="object-cover"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={onClear}
            className="top-2 right-2 absolute h-7 w-7"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label className="flex flex-col justify-center items-center border-2 border-slate-200 border-dashed hover:bg-slate-50 border-slate-200 rounded-xl w-full h-28 cursor-pointer transition-all">
          <ImagePlus className="mb-1 w-6 h-6 text-slate-400" />
          <span className="font-medium text-[11px] text-slate-500">
            Klik untuk unggah brosur khusus keberangkatan ini
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={onFileSelect}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
