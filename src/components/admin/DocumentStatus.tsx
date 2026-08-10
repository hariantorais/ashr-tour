'use client';

import type { DocumentValidationResult } from '@/lib/validation/document';
import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface DocumentStatusProps {
  validation: DocumentValidationResult;
  showDetails?: boolean;
}

export default function DocumentStatus({
  validation,
  showDetails = false,
}: DocumentStatusProps) {
  const { status, score, messages } = validation;

  return (
    <div className="space-y-1.5">
      {/* Progress Bar & Lencana Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {status === 'complete' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
              <CheckCircle2 className="h-3 w-3" /> Lengkap
            </span>
          )}
          {status === 'warning' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
              <AlertTriangle className="h-3 w-3" /> Paspor &lt; 6 Bln
            </span>
          )}
          {status === 'error' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
              <XCircle className="h-3 w-3" /> Data Tidak Valid
            </span>
          )}
          {status === 'incomplete' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
              <Clock className="h-3 w-3" /> Belum Lengkap
            </span>
          )}
        </div>
        <span className="text-[11px] font-extrabold text-slate-600">
          {score}%
        </span>
      </div>

      {/* Visual Progress Bar */}
      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            status === 'complete'
              ? 'bg-emerald-500'
              : status === 'warning'
                ? 'bg-amber-500'
                : status === 'error'
                  ? 'bg-rose-500'
                  : 'bg-slate-400'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Catatan / Rincian Kekurangan Dokumen */}
      {showDetails && messages.length > 0 && (
        <ul className="mt-2 space-y-1 text-[10px] text-slate-500">
          {messages.map((msg, idx) => (
            <li key={idx} className="flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
              <span>{msg}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
