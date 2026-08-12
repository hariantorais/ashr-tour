'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, User } from 'lucide-react';
import {
  Control,
  Controller,
  FieldErrors,
  UseFormRegister,
} from 'react-hook-form';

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

interface FamilyMemberCardProps {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
  control: Control<QuickRegistrationFormValues>;
  register: UseFormRegister<QuickRegistrationFormValues>;
  errors: FieldErrors<QuickRegistrationFormValues>;
}

export function FamilyMemberCard({
  index,
  canRemove,
  onRemove,
  control,
  register,
  errors,
}: FamilyMemberCardProps) {
  return (
    <div className="relative p-4 border border-slate-200/80 bg-slate-50/50 rounded-xl space-y-3.5 w-full">
      {/* Header Baris Jamaah */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-100/60 text-amber-800 rounded-lg">
            <User className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold text-slate-800">
            Jamaah #{index + 1}
          </span>
        </div>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            onClick={onRemove}
            title="Hapus Jamaah"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Baris 1: Nama Lengkap & NIK KTP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        <div className="space-y-1 w-full">
          <label className="block text-[11px] font-bold text-slate-700">
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="Sesuai KTP / Paspor"
            aria-invalid={!!errors.family_members?.[index]?.full_name}
            className="h-9 text-xs w-full bg-white"
            {...register(`family_members.${index}.full_name`, {
              required: 'Nama wajib diisi',
            })}
          />
          {errors.family_members?.[index]?.full_name?.message && (
            <p className="text-[10px] font-medium text-rose-500 mt-0.5">
              {errors.family_members[index]?.full_name?.message}
            </p>
          )}
        </div>

        <div className="space-y-1 w-full">
          <label className="block text-[11px] font-bold text-slate-700">
            NIK KTP (16 Digit) <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="3201xxxxxxxxxxxx"
            maxLength={16}
            aria-invalid={!!errors.family_members?.[index]?.identity_number}
            className="h-9 text-xs w-full bg-white"
            {...register(`family_members.${index}.identity_number`, {
              required: 'NIK wajib diisi',
              onChange: (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
              },
            })}
          />
          {errors.family_members?.[index]?.identity_number?.message && (
            <p className="text-[10px] font-medium text-rose-500 mt-0.5">
              {errors.family_members[index]?.identity_number?.message}
            </p>
          )}
        </div>
      </div>

      {/* Baris 2: No HP, Jenis Kelamin & Hubungan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
        <div className="space-y-1 w-full">
          <label className="block text-[11px] font-bold text-slate-700">
            Nomor HP / WA <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="0812xxxxxxxx"
            maxLength={14}
            aria-invalid={!!errors.family_members?.[index]?.phone_number}
            className="h-9 text-xs w-full bg-white"
            {...register(`family_members.${index}.phone_number`, {
              required: 'No. HP wajib diisi',
              onChange: (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
              },
            })}
          />
          {errors.family_members?.[index]?.phone_number?.message && (
            <p className="text-[10px] font-medium text-rose-500 mt-0.5">
              {errors.family_members[index]?.phone_number?.message}
            </p>
          )}
        </div>

        {/* SELECT JENIS KELAMIN */}
        <div className="space-y-1 w-full">
          <label className="block text-[11px] font-bold text-slate-700">
            Jenis Kelamin
          </label>
          <Controller
            control={control}
            name={`family_members.${index}.gender`}
            render={({ field: selectField }) => (
              <Select
                value={selectField.value ?? 'male'}
                onValueChange={selectField.onChange}
              >
                <SelectTrigger
                  aria-invalid={!!errors.family_members?.[index]?.gender}
                  className="h-9 text-xs w-full bg-white justify-between font-medium"
                >
                  <SelectValue>
                    {selectField.value === 'female' ? 'Perempuan' : 'Laki-Laki'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent align="start" className="w-full">
                  <SelectItem value="male" className="text-xs">
                    Laki-Laki
                  </SelectItem>
                  <SelectItem value="female" className="text-xs">
                    Perempuan
                  </SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {/* SELECT HUBUNGAN */}
        <div className="space-y-1 w-full">
          <label className="block text-[11px] font-bold text-slate-700">
            Hubungan
          </label>
          <Controller
            control={control}
            name={`family_members.${index}.relationship`}
            render={({ field: selectField }) => {
              const relLabels: Record<string, string> = {
                head: 'Kepala Keluarga',
                spouse: 'Suami / Istri',
                child: 'Anak',
                parent: 'Orang Tua',
                other: 'Lainnya',
              };

              return (
                <Select
                  value={selectField.value ?? 'head'}
                  onValueChange={selectField.onChange}
                >
                  <SelectTrigger
                    aria-invalid={
                      !!errors.family_members?.[index]?.relationship
                    }
                    className="h-9 text-xs w-full bg-white justify-between font-medium"
                  >
                    <SelectValue>
                      {relLabels[selectField.value] || 'Kepala Keluarga'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent align="start" className="w-full">
                    <SelectItem value="head" className="text-xs">
                      Kepala Keluarga
                    </SelectItem>
                    <SelectItem value="spouse" className="text-xs">
                      Suami / Istri
                    </SelectItem>
                    <SelectItem value="child" className="text-xs">
                      Anak
                    </SelectItem>
                    <SelectItem value="parent" className="text-xs">
                      Orang Tua
                    </SelectItem>
                    <SelectItem value="other" className="text-xs">
                      Lainnya
                    </SelectItem>
                  </SelectContent>
                </Select>
              );
            }}
          />
        </div>
      </div>
    </div>
  );
}
