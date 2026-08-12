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
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

export interface JamaahFormData {
  id?: string;
  full_name: string;
  nik: string;
  identity_number?: string;
  birth_date: string;
  passport_number?: string;
  passport_expiry?: string;
  gender: 'L' | 'P';
  phone: string;
  email?: string;
  address?: string;
  emergency_contact?: string;
  registration_id?: string | null;
}

export interface JamaahSubmitResponse {
  success: boolean;
  message: string;
}

interface JamaahFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: JamaahFormData) => Promise<JamaahSubmitResponse | void>;
  initialData?: JamaahFormData | null;
}

export default function JamaahFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: JamaahFormModalProps) {
  const [formData, setFormData] = useState<JamaahFormData>({
    full_name: initialData?.full_name || '',
    nik: initialData?.nik || initialData?.identity_number || '',
    identity_number: initialData?.identity_number || initialData?.nik || '',
    birth_date: initialData?.birth_date || '',
    passport_number: initialData?.passport_number || '',
    passport_expiry: initialData?.passport_expiry || '',
    gender: initialData?.gender || 'L',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    address: initialData?.address || '',
    emergency_contact: initialData?.emergency_contact || '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field: keyof JamaahFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Gagal menyimpan data jamaah:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Edit Data Jamaah' : 'Tambah Jamaah Baru'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Nama Lengkap */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Nama Lengkap (sesuai Paspor/KTP)
            </label>
            <Input
              required
              placeholder="Masukkan nama lengkap..."
              value={formData.full_name}
              onChange={(e) => handleChange('full_name', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* NIK */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                NIK (KTP)
              </label>
              <Input
                required
                placeholder="3271..."
                value={formData.nik}
                onChange={(e) => handleChange('nik', e.target.value)}
              />
            </div>

            {/* Tanggal Lahir */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Tanggal Lahir
              </label>
              <Input
                type="date"
                required
                value={formData.birth_date}
                onChange={(e) => handleChange('birth_date', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Nomor Paspor */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                No. Paspor (Opsional)
              </label>
              <Input
                placeholder="B1234567"
                value={formData.passport_number}
                onChange={(e) =>
                  handleChange('passport_number', e.target.value)
                }
              />
            </div>

            {/* Expired Paspor */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Masa Berlaku Paspor
              </label>
              <Input
                type="date"
                value={formData.passport_expiry}
                onChange={(e) =>
                  handleChange('passport_expiry', e.target.value)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Jenis Kelamin */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Jenis Kelamin
              </label>
              <Select
                value={formData.gender}
                onValueChange={(val) =>
                  handleChange('gender', (val as 'L' | 'P') ?? 'L')
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Pilih Jenis Kelamin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">Laki-laki</SelectItem>
                  <SelectItem value="P">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Nomor Telepon / WA */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                No. WhatsApp / HP
              </label>
              <Input
                required
                placeholder="0812..."
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
              />
            </div>
          </div>

          {/* Alamat */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Alamat Lengkap
            </label>
            <Input
              placeholder="Masukkan alamat tinggal..."
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {initialData ? 'Simpan Perubahan' : 'Tambah Jamaah'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
