'use client';

import { Button } from '@/components/ui/button';
import {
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
import { Trash2 } from 'lucide-react';
import { ControllerRenderProps, UseFormReturn } from 'react-hook-form';
import { RegistrationFormInput } from '../../_lib/registration.schema';

interface RegistrationMemberItemProps {
  // ✅ STRICT TYPE: Menggunakan RegistrationFormInput dari Zod (Tanpa 'any')
  form: UseFormReturn<RegistrationFormInput>;
  index: number;
  onRemove: (index: number) => void;
}

export default function RegistrationMemberItem({
  form,
  index,
  onRemove,
}: RegistrationMemberItemProps) {
  return (
    <div className="p-3 bg-slate-50/60 border border-slate-200 rounded-xl space-y-2 relative">
      <div className="flex justify-between items-center border-b border-slate-200/60 pb-1.5">
        <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px]">
            {index + 1}
          </span>
          {index === 0
            ? 'Jamaah Utama (Penanggung Jawab)'
            : `Anggota Keluarga #${index + 1}`}
        </span>

        {index > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRemove(index)}
            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-6 px-1.5 text-[10px] font-semibold cursor-pointer"
          >
            <Trash2 className="h-3 w-3 mr-1" /> Hapus
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {/* Nama Lengkap */}
        <FormField
          control={form.control}
          name={`family_members.${index}.full_name`}
          render={({
            field,
          }: {
            field: ControllerRenderProps<
              RegistrationFormInput,
              `family_members.${number}.full_name`
            >;
          }) => (
            <FormItem className="space-y-1">
              <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                Nama Lengkap (KTP)
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Contoh: Ahmad Fulan"
                  className="text-xs bg-white h-8"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-2">
          {/* NIK */}
          <FormField
            control={form.control}
            name={`family_members.${index}.identity_number`}
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                RegistrationFormInput,
                `family_members.${number}.identity_number`
              >;
            }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                  NIK (16 Digit)
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    autoComplete="off"
                    placeholder="3201234567890001"
                    className="text-xs bg-white h-8 font-mono"
                    onChange={(e) =>
                      field.onChange(e.target.value.replace(/\D/g, ''))
                    }
                  />
                </FormControl>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />

          {/* No WhatsApp */}
          <FormField
            control={form.control}
            name={`family_members.${index}.phone_number`}
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                RegistrationFormInput,
                `family_members.${number}.phone_number`
              >;
            }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                  No. WhatsApp
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="text"
                    inputMode="numeric"
                    maxLength={14}
                    autoComplete="off"
                    placeholder="081234567890"
                    className="text-xs bg-white h-8 font-mono"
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

        <div className="grid grid-cols-2 gap-2">
          {/* Jenis Kelamin */}
          <FormField
            control={form.control}
            name={`family_members.${index}.gender`}
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                RegistrationFormInput,
                `family_members.${number}.gender`
              >;
            }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                  Jenis Kelamin
                </FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full text-xs font-medium bg-white h-8">
                      <SelectValue placeholder="Pilih Jenis Kelamin">
                        {field.value === 'male'
                          ? 'Laki-Laki'
                          : field.value === 'female'
                            ? 'Perempuan'
                            : undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Laki-Laki</SelectItem>
                      <SelectItem value="female">Perempuan</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />

          {/* Email */}
          <FormField
            control={form.control}
            name={`family_members.${index}.email`}
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                RegistrationFormInput,
                `family_members.${number}.email`
              >;
            }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-[10px] font-bold text-slate-600 uppercase">
                  Email (Opsional)
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="ahmad@gmail.com"
                    className="text-xs bg-white h-8"
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
