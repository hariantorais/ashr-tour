'use client';

import { deletePackageAction } from '@/app/admin/(dashboard)/paket/_lib/package.actions';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface ConfirmDeletePackageModalProps {
  target: { id: string; title: string } | null;
  onClose: () => void;
}

export default function ConfirmDeletePackageModal({
  target,
  onClose,
}: ConfirmDeletePackageModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePackageAction(id),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Berhasil Dihapus',
          description: res.message || 'Paket berhasil dihapus.',
        });
        queryClient.invalidateQueries({ queryKey: ['packages'] });
        onClose();
      } else {
        toast({
          title: 'Gagal Menghapus',
          description: res.message,
          variant: 'destructive',
        });
      }
    },
  });

  return (
    <ConfirmDialog
      isOpen={!!target}
      title="Hapus Paket Umrah?"
      description={`Apakah Anda yakin ingin menghapus paket "${target?.title || ''}"? Tindakan ini tidak dapat dibatalkan.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      variant="danger"
      isLoading={deleteMutation.isPending}
      onConfirm={() => target && deleteMutation.mutate(target.id)}
      onClose={onClose}
    />
  );
}
