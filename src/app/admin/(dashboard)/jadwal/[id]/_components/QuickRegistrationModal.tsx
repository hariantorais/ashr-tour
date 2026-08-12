'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { BedDouble, Loader2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';

// Import relatif dari folder _components yang sama di dalam [id]
import {
  FamilyMemberCard,
  type QuickRegistrationFormValues,
} from './FamilyMemberCard';

interface QuickRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: QuickRegistrationFormValues) => Promise<void> | void;
  scheduleTitle?: string;
}

export default function QuickRegistrationModal({
  isOpen,
  onClose,
  onSubmit,
  scheduleTitle,
}: QuickRegistrationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuickRegistrationFormValues>({
    defaultValues: {
      room_type: 'quad',
      family_members: [
        {
          full_name: '',
          identity_number: '',
          phone_number: '',
          gender: 'male',
          relationship: 'head',
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'family_members',
  });

  const handleFormSubmit = async (values: QuickRegistrationFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(values);
      reset();
      onClose();
    } catch (error) {
      console.error('Gagal memproses pendaftaran cepat:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[720px] max-h-[88vh] overflow-y-auto p-6 rounded-2xl border-slate-200 shadow-xl">
        {/* Modal Header */}
        <DialogHeader className="space-y-1 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600 shrink-0">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              {/* 👈 Judul diperbarui agar kontekstual & profesional */}
              <DialogTitle className="text-base font-extrabold text-slate-900 tracking-tight">
                Tambah Data Jamaah
              </DialogTitle>
              {scheduleTitle && (
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Jadwal Keberangkatan:{' '}
                  <span className="font-bold text-slate-700">
                    {scheduleTitle}
                  </span>
                </p>
              )}
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-5 pt-2"
        >
          {/* Section 1: Pilihan Tipe Kamar */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 space-y-1.5 w-full">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-amber-600" />
              Pilihan Tipe Kamar <span className="text-rose-500">*</span>
            </label>
            <Controller
              control={control}
              name="room_type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-9.5 text-xs w-full bg-white font-semibold border-slate-200 shadow-2xs justify-between">
                    <SelectValue placeholder="Pilih Tipe Kamar" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectItem value="quad" className="text-xs font-medium">
                      Quad (4 Orang / Kamar)
                    </SelectItem>
                    <SelectItem value="triple" className="text-xs font-medium">
                      Triple (3 Orang / Kamar)
                    </SelectItem>
                    <SelectItem value="double" className="text-xs font-medium">
                      Double (2 Orang / Kamar)
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Section 2: Data Jamaah */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-500" />
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Data Jamaah
                </h4>
                <Badge
                  variant="secondary"
                  className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700"
                >
                  {fields.length} Orang
                </Badge>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 border-slate-300 text-slate-700 bg-white hover:bg-slate-50 font-bold shadow-2xs"
                onClick={() =>
                  append({
                    full_name: '',
                    identity_number: '',
                    phone_number: '',
                    gender: 'male',
                    relationship: 'child',
                  })
                }
              >
                <UserPlus className="h-3.5 w-3.5 text-amber-600" />
                Tambah Baris Jamaah
              </Button>
            </div>

            <Separator className="bg-slate-100" />

            {/* Loop Baris Jamaah */}
            <div className="space-y-3">
              {fields.map((field, idx) => (
                <FamilyMemberCard
                  key={field.id}
                  index={idx}
                  canRemove={fields.length > 1}
                  onRemove={() => remove(idx)}
                  control={control}
                  register={register}
                  errors={errors}
                />
              ))}
            </div>
          </div>

          {/* Footer Modal Action Buttons */}
          <DialogFooter className="pt-3 border-t border-slate-100 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-xs font-bold h-9"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-9 gap-2 shadow-2xs"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Proses Pendaftaran
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
