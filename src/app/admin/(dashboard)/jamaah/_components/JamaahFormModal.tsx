'use client';

import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { type JamaahDetailItem } from '../_lib/jamaah.actions';
import { jamaahSchema, type JamaahFormValues } from '../_lib/jamaah.schema';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface JamaahFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: JamaahFormValues) => Promise<void>;
  initialData?: JamaahDetailItem | null;
  isLoading?: boolean;
}

export default function JamaahFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}: JamaahFormModalProps) {
  const { toast } = useToast();

  const form = useForm<JamaahFormValues>({
    resolver: zodResolver(jamaahSchema),
    defaultValues: {
      id: '',
      full_name: '',
      nik: '',
      birth_date: '',
      passport_number: '',
      passport_expiry: '',
      gender: 'L',
      phone: '',
      email: '',
      address: '',
      emergency_contact: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        form.reset({
          id: initialData.id,
          registration_id: initialData.registration_id || null,
          full_name: initialData.full_name || '',
          nik: initialData.nik || '',
          birth_date: initialData.birth_date || '',
          passport_number: initialData.passport_number || '',
          passport_expiry: initialData.passport_expiry || '',
          gender: (initialData.gender as 'L' | 'P') || 'L',
          phone: initialData.phone || '',
          email: initialData.email || '',
          address: initialData.address || '',
          emergency_contact: initialData.emergency_contact || '',
        });
      } else {
        form.reset({
          id: '',
          registration_id: null,
          full_name: '',
          nik: '',
          birth_date: '',
          passport_number: '',
          passport_expiry: '',
          gender: 'L',
          phone: '',
          email: '',
          address: '',
          emergency_contact: '',
        });
      }
    }
  }, [isOpen, initialData, form]);

  const handleFormSubmit = async (values: JamaahFormValues) => {
    // Jalankan submit parent tanpa menutup modal di sini
    await onSubmit(values);
  };

  const handleInvalidSubmit = (errors: unknown) => {
    console.error('❌ Form Validation Error:', errors);
    toast({
      title: 'Validasi Form Gagal',
      description: 'Mohon periksa kembali isian form yang belum sesuai.',
      variant: 'destructive',
    });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        // Mencegah modal tertutup saat proses submitting berlangsung
        if (!open && !isLoading && !form.formState.isSubmitting) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Edit Data Jamaah' : 'Tambah Jamaah Baru'}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Perbarui identitas fisik, paspor, dan kontak darurat jamaah.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit, handleInvalidSubmit)}
            className="space-y-3.5 py-1"
          >
            {/* Nama Lengkap */}
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-semibold text-slate-700">
                    Nama Lengkap (sesuai Paspor/KTP)
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Masukkan nama lengkap..."
                      className="text-xs h-9"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              {/* NIK */}
              <FormField
                control={form.control}
                name="nik"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-semibold text-slate-700">
                      NIK (KTP)
                    </FormLabel>
                    <FormControl>
                      <Input
                        maxLength={16}
                        placeholder="3271..."
                        className="text-xs h-9 font-mono"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.replace(/\D/g, ''))
                        }
                      />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />

              {/* Tanggal Lahir */}
              <FormField
                control={form.control}
                name="birth_date"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-semibold text-slate-700">
                      Tanggal Lahir
                    </FormLabel>
                    <FormControl>
                      <Input type="date" className="text-xs h-9" {...field} />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Paspor */}
              <FormField
                control={form.control}
                name="passport_number"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-semibold text-slate-700">
                      No. Paspor (Opsional)
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="B1234567"
                        className="text-xs h-9 uppercase font-mono"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />

              {/* Expired Paspor */}
              <FormField
                control={form.control}
                name="passport_expiry"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-semibold text-slate-700">
                      Masa Berlaku Paspor
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        className="text-xs h-9"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Jenis Kelamin */}
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-semibold text-slate-700">
                      Jenis Kelamin
                    </FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={(val: 'L' | 'P' | null) => {
                          if (val) field.onChange(val);
                        }}
                      >
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue placeholder="Pilih Jenis Kelamin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="L">Laki-laki</SelectItem>
                          <SelectItem value="P">Perempuan</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />

              {/* Telepon */}
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-semibold text-slate-700">
                      No. WhatsApp / HP
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0812..."
                        className="text-xs h-9 font-mono"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.replace(/\D/g, ''))
                        }
                      />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />
            </div>

            {/* Alamat */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-semibold text-slate-700">
                    Alamat Lengkap
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Masukkan alamat tinggal..."
                      className="text-xs h-9"
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading || form.formState.isSubmitting}
                className="h-8 text-xs font-semibold"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isLoading || form.formState.isSubmitting}
                className="h-8 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950"
              >
                {(isLoading || form.formState.isSubmitting) && (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                )}
                {initialData ? 'Simpan Perubahan' : 'Tambah Jamaah'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
