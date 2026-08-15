'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { AlertCircle, Loader2 } from 'lucide-react';

import type { RegistrationItem } from '../_lib/registration.actions';
import { RegistrationFormValues } from '../_lib/registration.schema';

import RegistrationMembersSection from './admin-registration-modal/RegistrationMembersSection';
import RegistrationPackageSection from './admin-registration-modal/RegistrationPackageSection';
import { useAdminRegistrationModal } from './admin-registration-modal/useAdminRegistrationModal';

interface AdminRegistrationModalProps {
  isOpen: boolean;
  initialData?: RegistrationItem | null;
  onClose: () => void;
  onSubmit: (
    values: RegistrationFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export default function AdminRegistrationModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}: AdminRegistrationModalProps) {
  const {
    form,
    fields,
    append,
    remove,
    generalError,
    showFilter,
    setShowFilter,
    filterYear,
    setFilterYear,
    filterMonth,
    setFilterMonth,
    availableYears,
    filteredSchedules,
    loadingSchedules,
    selectedSchedule,
    calculatedTotalPrice,
    remainingQuota,
    isOverQuota,
    onFormSubmit,
    getMonthName,
  } = useAdminRegistrationModal({ isOpen, initialData, onSubmit });

  const handleClose = () => {
    setShowFilter(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-5">
        <DialogHeader className="pb-1 border-b border-slate-100">
          <DialogTitle className="text-base font-bold text-slate-900">
            {initialData
              ? 'Edit Data Pendaftaran Keluarga'
              : 'Pendaftaran Jamaah & Keluarga'}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Daftarkan satu jamaah atau satu rombongan keluarga dalam 1
            transaksi.
          </DialogDescription>
        </DialogHeader>

        {generalError && (
          <div className="p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{generalError}</span>
          </div>
        )}

        {isOverQuota && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Jumlah rombongan ({fields.length} orang) melebihi sisa kuota paket
              yang tersedia ({remainingQuota} seat).
            </span>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onFormSubmit)}
            className="space-y-3.5"
          >
            <RegistrationPackageSection
              form={form}
              showFilter={showFilter}
              setShowFilter={setShowFilter}
              filterYear={filterYear}
              setFilterYear={setFilterYear}
              filterMonth={filterMonth}
              setFilterMonth={setFilterMonth}
              availableYears={availableYears}
              getMonthName={getMonthName}
              loadingSchedules={loadingSchedules}
              filteredSchedules={filteredSchedules}
              selectedSchedule={selectedSchedule}
              calculatedTotalPrice={calculatedTotalPrice}
              memberCount={fields.length}
            />

            <RegistrationMembersSection
              form={form}
              fields={fields}
              disableAdd={fields.length >= remainingQuota}
              onAppend={() =>
                append({
                  full_name: '',
                  identity_number: '',
                  phone_number: '',
                  email: '',
                  gender: 'male',
                  relationship: 'spouse',
                })
              }
              onRemove={remove}
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                disabled={form.formState.isSubmitting}
                onClick={handleClose}
                className="text-xs font-bold h-8 cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting || isOverQuota}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-8 cursor-pointer disabled:opacity-50"
              >
                {form.formState.isSubmitting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                )}
                {initialData
                  ? 'Simpan Perubahan'
                  : `Proses Pendaftaran (${fields.length} Orang)`}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
