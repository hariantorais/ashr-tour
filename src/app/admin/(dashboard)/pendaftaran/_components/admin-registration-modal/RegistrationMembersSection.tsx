'use client';

import { Button } from '@/components/ui/button';
import { Plus, User } from 'lucide-react';
import { UseFormReturn } from 'react-hook-form';
import { RegistrationFormInput } from '../../_lib/registration.schema';
import RegistrationMemberItem from './RegistrationMemberItem';

interface RegistrationMembersSectionProps {
  // ✅ STRICT TYPE: Menggunakan RegistrationFormInput dari Zod (Tanpa 'any')
  form: UseFormReturn<RegistrationFormInput>;
  fields: Array<
    RegistrationFormInput['family_members'][number] & { id: string }
  >;
  onAppend: () => void;
  onRemove: (index: number) => void;
  disableAdd: boolean;
}

export default function RegistrationMembersSection({
  form,
  fields,
  onAppend,
  onRemove,
  disableAdd,
}: RegistrationMembersSectionProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
        <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-slate-500" /> Anggota Jamaah /
          Rombongan ({fields.length})
        </h3>
        <Button
          type="button"
          size="sm"
          disabled={disableAdd}
          onClick={onAppend}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-bold h-7 px-2.5 cursor-pointer disabled:opacity-50"
        >
          <Plus className="h-3 w-3 mr-1" /> Tambah Anggota
        </Button>
      </div>

      <div className="space-y-2.5">
        {fields.map((field, index) => (
          <RegistrationMemberItem
            key={field.id}
            form={form}
            index={index}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  );
}
