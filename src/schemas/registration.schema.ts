import { z } from 'zod';

const uuidRegex =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const familyMemberSchema = z.object({
  id: z.string().optional(),
  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  identity_number: z.string().length(16, 'NIK harus persis 16 digit angka'),
  phone_number: z.string().min(10, 'Nomor HP minimal 10 digit'),
  email: z
    .string()
    .email('Email tidak valid')
    .optional()
    .nullable()
    .or(z.literal('')),
  gender: z.enum(['male', 'female'], { message: 'Pilih jenis kelamin' }),
  birth_date: z.string().optional().nullable(),
  passport_number: z.string().optional().nullable(),
  passport_expiry: z.string().optional().nullable(),
  relationship: z.enum(['head', 'spouse', 'child', 'parent', 'other']),
});

export const registrationSchema = z.object({
  id: z
    .string()
    .regex(uuidRegex, 'ID harus berformat UUID')
    .optional()
    .or(z.literal('')),
  registration_number: z
    .string()
    .min(3, 'Nomor pendaftaran wajib diisi')
    .optional()
    .or(z.literal('')),
  schedule_id: z.string().uuid('Pilih jadwal keberangkatan yang valid'),
  agent_id: z.string().uuid().optional().nullable().or(z.literal('')),
  room_type: z.enum(['quad', 'triple', 'double'], {
    message: 'Pilih tipe kamar',
  }),
  total_price: z.number().min(0, 'Total harga tidak boleh negatif'),
  status: z.enum(['pending', 'approved', 'rejected', 'cancelled']),

  // Backward-compatibility single jamaah
  full_name: z.string().min(3).optional(),
  identity_number: z.string().length(16).optional(),
  phone_number: z.string().min(10).optional(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  gender: z.enum(['male', 'female']).optional(),
  nik: z.string().length(16).optional(),
  phone: z.string().min(10).optional(),
  birth_date: z.string().optional().nullable(),
  passport_number: z.string().optional().nullable(),
  passport_expiry: z.string().optional().nullable(),
  ktp_file_url: z.string().optional().nullable(),
  passport_file_url: z.string().optional().nullable(),

  // Array rombongan / keluarga
  family_members: z.array(familyMemberSchema),
});

export type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;
export type RegistrationFormValues = z.infer<typeof registrationSchema>;
export type RegistrationFormInput = RegistrationFormValues;
