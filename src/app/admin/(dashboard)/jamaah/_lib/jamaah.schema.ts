import { z } from 'zod';

export const jamaahSchema = z.object({
  id: z.string().optional().or(z.literal('')),
  registration_id: z
    .string()
    .uuid('Pilih nomor pendaftaran yang valid')
    .optional()
    .or(z.literal(''))
    .nullable(),

  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  nik: z
    .string()
    .length(16, 'NIK harus 16 digit angka')
    .regex(/^\d+$/, 'NIK hanya boleh berisi angka'),
  phone: z
    .string()
    .min(10, 'Nomor HP minimal 10 digit')
    .regex(/^\d+$/, 'Nomor HP hanya boleh berisi angka'),
  email: z
    .string()
    .email('Email tidak valid')
    .optional()
    .or(z.literal(''))
    .nullable(),
  gender: z.enum(['L', 'P'], { message: 'Pilih jenis kelamin' }),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
  passport_number: z.string().optional().or(z.literal('')).nullable(),
  passport_expiry: z.string().optional().or(z.literal('')).nullable(),
  address: z.string().optional().or(z.literal('')).nullable(),
  emergency_contact: z.string().optional().or(z.literal('')).nullable(),
  emergency_phone: z.string().optional().or(z.literal('')).nullable(),
});

export type JamaahFormValues = z.infer<typeof jamaahSchema>;
