import { z } from 'zod';

export const jamaahSchema = z.object({
  id: z.string().uuid('ID harus berformat UUID').optional().or(z.literal('')),

  // Dibuat opsional agar jamaah bisa disimpan tanpa dipaksa terikat ke pendaftaran/rombongan
  registration_id: z
    .string()
    .uuid('Pilih nomor pendaftaran yang valid')
    .optional()
    .or(z.literal(''))
    .nullable(),

  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  nik: z.string().length(16, 'NIK harus 16 digit angka'),
  phone: z.string().min(10, 'Nomor HP minimal 10 digit'),
  email: z.string().email('Email tidak valid').optional().or(z.literal('')),
  gender: z.enum(['L', 'P'], { message: 'Pilih jenis kelamin' }),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
  passport_number: z.string().optional().or(z.literal('')),
  passport_expiry: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  emergency_contact: z.string().optional().or(z.literal('')),
  emergency_phone: z.string().optional().or(z.literal('')),
});

export type JamaahFormValues = z.infer<typeof jamaahSchema>;
