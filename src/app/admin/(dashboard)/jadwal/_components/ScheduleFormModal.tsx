'use client';

import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { DateInputCustom } from '@/components/ui/DateInputCustom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

import {
  upsertScheduleAction,
  type ScheduleWithPackage,
} from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { type ScheduleFormValues } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.schema';
import {
  getPackagesAction,
  type PackageItem,
} from '@/app/admin/(dashboard)/paket/_lib/package.actions';
import { uploadEbrochureAction } from '@/lib/actions/upload.actions';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { EbrochureUploader } from './EbrochureUploader';

interface ScheduleFormModalProps {
  isOpen: boolean;
  initialData?: ScheduleWithPackage | null;
  onClose: () => void;
}

export default function ScheduleFormModal({
  isOpen,
  initialData,
  onClose,
}: ScheduleFormModalProps) {
  const formKey = isOpen
    ? initialData
      ? `edit-${initialData.id}`
      : 'new-schedule'
    : 'closed';

  return (
    <ScheduleFormModalContent
      key={formKey}
      isOpen={isOpen}
      initialData={initialData}
      onClose={onClose}
    />
  );
}

function ScheduleFormModalContent({
  isOpen,
  initialData,
  onClose,
}: ScheduleFormModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: packages = [] } = useQuery<PackageItem[]>({
    queryKey: ['packages'],
    queryFn: () => getPackagesAction(),
    enabled: isOpen,
  });

  const [formData, setFormData] = useState<ScheduleFormValues>(() => {
    if (initialData) {
      return {
        id: initialData.id,
        package_id: initialData.package_id,
        departure_date: initialData.departure_date,
        return_date: initialData.return_date,
        price_quad: initialData.price_quad,
        price_triple: initialData.price_triple || undefined,
        price_double: initialData.price_double || undefined,
        quota: initialData.quota,
        remaining_quota: initialData.remaining_quota,
        ebrochure_url: initialData.ebrochure_url || '',
      };
    }
    return {
      package_id: '',
      departure_date: '',
      return_date: '',
      price_quad: 25000000,
      price_triple: 27000000,
      price_double: 30000000,
      quota: 45,
      ebrochure_url: '',
    };
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialData?.ebrochure_url || null
  );
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>(
    {}
  );
  const [generalError, setGeneralError] = useState<string | null>(null);

  const selectedPackage = packages.find(
    (pkg) => pkg.id === formData.package_id
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'Berkas Terlalu Besar',
          description: 'Ukuran maksimal gambar brosur adalah 5MB.',
          variant: 'destructive',
        });
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const upsertMutation = useMutation({
    mutationFn: async (payload: ScheduleFormValues) => {
      let finalEbrochureUrl = payload.ebrochure_url;

      if (selectedFile) {
        setIsUploading(true);
        const uploadFormData = new FormData();
        uploadFormData.append('file', selectedFile);

        const uploadRes = await uploadEbrochureAction(uploadFormData);
        setIsUploading(false);

        if (!uploadRes.success || !uploadRes.publicUrl) {
          throw new Error(
            uploadRes.message || 'Gagal mengunggah gambar brosur.'
          );
        }
        finalEbrochureUrl = uploadRes.publicUrl;
      }

      return upsertScheduleAction({
        ...payload,
        ebrochure_url: finalEbrochureUrl,
      });
    },
    onSuccess: (res) => {
      if (res.success && res.data) {
        toast({
          title: 'Berhasil Disimpan',
          description: formData.id
            ? 'Jadwal keberangkatan berhasil diperbarui.'
            : 'Jadwal keberangkatan baru berhasil ditambahkan.',
        });
        queryClient.invalidateQueries({ queryKey: ['schedules'] });
        onClose();
      } else {
        if (res.errors) setErrors(res.errors);
        const errMsg = res.message || 'Gagal menyimpan data jadwal.';
        setGeneralError(errMsg);
        toast({
          title: 'Gagal Menyimpan',
          description: errMsg,
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      setIsUploading(false);
      const errMsg = err.message || 'Terjadi kesalahan sistem.';
      setGeneralError(errMsg);
      toast({
        title: 'Error Server',
        description: errMsg,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);
    upsertMutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-extrabold text-base text-slate-900">
            <CalendarPlus className="w-5 h-5 text-amber-500" />
            {initialData
              ? 'Edit Jadwal Keberangkatan'
              : 'Tambah Jadwal Keberangkatan'}
          </DialogTitle>
        </DialogHeader>

        {generalError && (
          <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl font-medium text-rose-600 text-xs">
            {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Paket Umrah Induk */}
          <div className="space-y-1">
            <label className="block font-bold text-[11px] text-slate-700">
              Paket Umrah Induk <span className="text-rose-500">*</span>
            </label>
            <Select
              value={formData.package_id}
              onValueChange={(val) =>
                setFormData((prev) => ({ ...prev, package_id: val ?? '' }))
              }
            >
              <SelectTrigger className="w-full font-medium h-9 text-xs">
                <SelectValue placeholder="-- Pilih Paket Umrah --">
                  {selectedPackage
                    ? `${selectedPackage.title} (${selectedPackage.duration_days} Hari)`
                    : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {packages.map((pkg) => (
                  <SelectItem
                    key={pkg.id}
                    value={pkg.id}
                    className="font-medium text-xs"
                  >
                    {pkg.title} ({pkg.duration_days} Hari)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.package_id?.[0] && (
              <p className="font-medium text-[10px] text-rose-500">
                {errors.package_id[0]}
              </p>
            )}
          </div>

          {/* Tanggal Keberangkatan & Kepulangan */}
          <div className="gap-3 grid grid-cols-2">
            <DateInputCustom
              label="Tanggal Keberangkatan"
              value={formData.departure_date}
              onChange={(val: string) =>
                setFormData((prev) => ({ ...prev, departure_date: val }))
              }
              error={errors.departure_date?.[0]}
              required
            />

            <DateInputCustom
              label="Tanggal Kepulangan"
              value={formData.return_date}
              onChange={(val: string) =>
                setFormData((prev) => ({ ...prev, return_date: val }))
              }
              error={errors.return_date?.[0]}
              required
            />
          </div>

          {/* Harga Kamar */}
          <div className="gap-3 grid grid-cols-3">
            <CurrencyInput
              label="Harga Quad (4 Orang)"
              value={formData.price_quad}
              onChange={(val: number) =>
                setFormData((prev) => ({ ...prev, price_quad: val }))
              }
              error={errors.price_quad?.[0]}
              required
            />
            <CurrencyInput
              label="Harga Triple (Opsional)"
              value={formData.price_triple || 0}
              onChange={(val: number) =>
                setFormData((prev) => ({ ...prev, price_triple: val }))
              }
              error={errors.price_triple?.[0]}
            />
            <CurrencyInput
              label="Harga Double (Opsional)"
              value={formData.price_double || 0}
              onChange={(val: number) =>
                setFormData((prev) => ({ ...prev, price_double: val }))
              }
              error={errors.price_double?.[0]}
            />
          </div>

          {/* Total Kuota Jamaah */}
          <div className="space-y-1">
            <label className="block font-bold text-[11px] text-slate-700">
              Total Kuota Jamaah <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              value={formData.quota}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData((prev) => ({
                  ...prev,
                  quota: Number(e.target.value),
                }))
              }
              className="h-9 text-xs"
              required
            />
            {errors.quota?.[0] && (
              <p className="font-medium text-[10px] text-rose-500">
                {errors.quota[0]}
              </p>
            )}
          </div>

          {/* Sub-Komponen Upload Brosur */}
          <EbrochureUploader
            previewUrl={previewUrl}
            onFileSelect={handleFileChange}
            onClear={() => {
              setSelectedFile(null);
              setPreviewUrl(null);
              setFormData((prev) => ({ ...prev, ebrochure_url: '' }));
            }}
          />

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={upsertMutation.isPending || isUploading}
              className="font-bold text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={upsertMutation.isPending || isUploading}
              className="bg-amber-500 hover:bg-amber-600 gap-2 font-bold text-slate-950 text-xs"
            >
              {upsertMutation.isPending || isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CalendarPlus className="w-4 h-4" />
              )}
              {initialData ? 'Simpan Perubahan' : 'Tambah Jadwal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
