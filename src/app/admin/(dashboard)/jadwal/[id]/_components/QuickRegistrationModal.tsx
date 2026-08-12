'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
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
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';

export interface FamilyMemberInput {
  full_name: string;
  identity_number: string;
  phone_number: string;
  gender: 'male' | 'female';
  relationship: 'head' | 'spouse' | 'child' | 'parent' | 'other';
}

export interface QuickRegistrationFormValues {
  room_type: 'quad' | 'triple' | 'double';
  family_members: FamilyMemberInput[];
}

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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-800">
            Pendaftaran Cepat Jamaah
          </DialogTitle>
          {scheduleTitle && (
            <p className="text-xs text-slate-500 mt-1">
              Jadwal: <span className="font-semibold">{scheduleTitle}</span>
            </p>
          )}
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-6 py-2"
        >
          {/* Tipe Kamar */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Pilihan Tipe Kamar
            </label>
            <Controller
              control={control}
              name="room_type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Pilih Tipe Kamar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quad">Quad (4 Orang / Kamar)</SelectItem>
                    <SelectItem value="triple">
                      Triple (3 Orang / Kamar)
                    </SelectItem>
                    <SelectItem value="double">
                      Double (2 Orang / Kamar)
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Anggota Keluarga / Jamaah */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="text-sm font-semibold text-slate-800">
                Data Jamaah ({fields.length} Orang)
              </h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5"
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
                <Plus className="h-3.5 w-3.5" />
                Tambah Jamaah
              </Button>
            </div>

            {fields.map((field, idx) => (
              <div
                key={field.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-700">
                    Jamaah #{idx + 1}
                  </span>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                      onClick={() => remove(idx)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Nama Lengkap */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Nama Lengkap
                    </label>
                    <Input
                      placeholder="Sesuai KTP/Paspor"
                      className="h-9 text-xs"
                      {...register(`family_members.${idx}.full_name`, {
                        required: 'Nama wajib diisi',
                      })}
                    />
                    {errors.family_members?.[idx]?.full_name?.message && (
                      <p className="text-[10px] text-rose-500 mt-1">
                        {errors.family_members[idx]?.full_name?.message}
                      </p>
                    )}
                  </div>

                  {/* NIK */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      NIK KTP (16 Digit)
                    </label>
                    <Input
                      placeholder="3201xxxxxxxxxxxx"
                      maxLength={16}
                      className="h-9 text-xs"
                      {...register(`family_members.${idx}.identity_number`, {
                        required: 'NIK wajib diisi',
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/\D/g, '');
                        },
                      })}
                    />
                    {errors.family_members?.[idx]?.identity_number?.message && (
                      <p className="text-[10px] text-rose-500 mt-1">
                        {errors.family_members[idx]?.identity_number?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Nomor HP */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Nomor HP/WA
                    </label>
                    <Input
                      placeholder="0812xxxxxxxx"
                      maxLength={14}
                      className="h-9 text-xs"
                      {...register(`family_members.${idx}.phone_number`, {
                        required: 'No. HP wajib diisi',
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/\D/g, '');
                        },
                      })}
                    />
                    {errors.family_members?.[idx]?.phone_number?.message && (
                      <p className="text-[10px] text-rose-500 mt-1">
                        {errors.family_members[idx]?.phone_number?.message}
                      </p>
                    )}
                  </div>

                  {/* Jenis Kelamin */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Jenis Kelamin
                    </label>
                    <Controller
                      control={control}
                      name={`family_members.${idx}.gender`}
                      render={({ field: selectField }) => (
                        <Select
                          value={selectField.value}
                          onValueChange={selectField.onChange}
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue placeholder="Pilih Jenis Kelamin" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Laki-Laki</SelectItem>
                            <SelectItem value="female">Perempuan</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  {/* Hubungan */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Hubungan
                    </label>
                    <Controller
                      control={control}
                      name={`family_members.${idx}.relationship`}
                      render={({ field: selectField }) => (
                        <Select
                          value={selectField.value}
                          onValueChange={selectField.onChange}
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue placeholder="Pilih Hubungan" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="head">
                              Kepala Keluarga
                            </SelectItem>
                            <SelectItem value="spouse">
                              Suami / Istri
                            </SelectItem>
                            <SelectItem value="child">Anak</SelectItem>
                            <SelectItem value="parent">Orang Tua</SelectItem>
                            <SelectItem value="other">Lainnya</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Proses Pendaftaran
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
