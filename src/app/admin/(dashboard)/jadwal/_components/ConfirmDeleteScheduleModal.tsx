'use client';

import { type ScheduleWithPackage } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface ConfirmDeleteScheduleModalProps {
  isOpen: boolean;
  schedule: ScheduleWithPackage | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteScheduleModal({
  isOpen,
  schedule,
  isDeleting,
  onClose,
  onConfirm,
}: ConfirmDeleteScheduleModalProps) {
  return (
    <AlertDialog open={isOpen && !!schedule} onOpenChange={onClose}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <div className="p-3 bg-rose-50 rounded-2xl text-rose-600 w-fit mb-2">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <AlertDialogTitle className="text-base font-extrabold text-slate-900">
            Hapus Jadwal Keberangkatan?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-slate-500 leading-relaxed">
            Jadwal keberangkatan untuk paket{' '}
            <strong className="text-slate-800">
              {schedule?.packages?.title}
            </strong>{' '}
            pada tanggal{' '}
            <strong className="text-slate-800">
              {schedule?.departure_date}
            </strong>{' '}
            akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="pt-2 border-t border-slate-100">
          <AlertDialogCancel
            onClick={onClose}
            disabled={isDeleting}
            className="text-xs font-bold"
          >
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold gap-2"
          >
            {isDeleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Hapus Jadwal
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
