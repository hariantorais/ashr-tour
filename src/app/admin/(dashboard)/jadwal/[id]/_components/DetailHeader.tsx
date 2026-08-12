'use client';

import { ArrowLeft, Download, FileText } from 'lucide-react';
import Link from 'next/link';

// Shadcn Imports
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface DetailHeaderProps {
  ebrochureUrl?: string | null;
  onOpenRegModal: () => void;
  onExportManifest: () => void;
  scheduleStatus?: {
    isFull: boolean;
    remainingQuota: number;
  };
}

export function DetailHeader({
  ebrochureUrl,
  onOpenRegModal,
  onExportManifest,
  scheduleStatus,
}: DetailHeaderProps) {
  const isFull = scheduleStatus?.isFull ?? false;

  return (
    <div className="space-y-4">
      {/* Main Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Back Button */}
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-slate-200 text-xs font-bold hover:border-slate-300 hover:bg-slate-50"
          nativeButton={false}
          render={<Link href="/admin/jadwal" />}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Jadwal</span>
        </Button>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Badge */}
          {scheduleStatus && (
            <Badge
              variant={isFull ? 'destructive' : 'secondary'}
              className="px-3 py-1 text-[10px] font-bold"
            >
              {isFull
                ? '🔴 Kuota Penuh'
                : `🟢 Sisa ${scheduleStatus.remainingQuota} Kursi`}
            </Badge>
          )}

          {/* E-Brochure Button */}
          {ebrochureUrl && (
            <Button
              variant="secondary"
              size="sm"
              className="gap-1.5 bg-slate-100 text-xs font-bold text-slate-700 hover:bg-slate-200"
              nativeButton={false}
              render={
                <a
                  href={ebrochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <FileText className="h-4 w-4 text-amber-500" />
              <span>Flyer Promo</span>
            </Button>
          )}

          {/* Export Manifest Button - Menggunakan native button bawaan */}
          <Button
            variant="default"
            size="sm"
            onClick={onExportManifest}
            className="gap-1.5 bg-slate-900 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Ekspor Manifest
          </Button>
        </div>
      </div>

      <Separator />
    </div>
  );
}
