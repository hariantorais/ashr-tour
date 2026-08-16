import { z } from 'zod';

// Enum Status Registrasi (Sinkron 100% dengan PostgreSQL Database Enum)
export const registrationStatusEnum = z.enum(
  [
    'draft',
    'pending',
    'approved',
    'rejected',
    'confirmed',
    'paid',
    'cancelled',
    'expired',
  ],
  {
    message: 'Status pendaftaran tidak valid',
  }
);

// Enum Tipe Kamar
export const roomTypeEnum = z.enum(['quad', 'triple', 'double'], {
  message: 'Pilih tipe kamar yang valid',
});

// Enum Hubungan Keluarga
export const familyRelationshipEnum = z.enum(
  ['head', 'spouse', 'child', 'parent', 'other'],
  {
    message: 'Pilih hubungan keluarga',
  }
);

// Enum Gender (Mendukung format DB 'L'/'P' serta UI 'male'/'female')
export const genderEnum = z.enum(['L', 'P', 'male', 'female'], {
  message: 'Pilih jenis kelamin',
});

export const familyMemberSchema = z.object({
  id: z.string().optional(),

  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),

  identity_number: z
    .string()
    .length(16, 'NIK harus persis 16 digit angka')
    .regex(/^[0-9]+$/, 'NIK hanya boleh berisi angka'),

  phone_number: z
    .string()
    .min(10, 'Nomor HP minimal 10 digit')
    .max(14, 'Nomor HP maksimal 14 digit')
    .regex(/^[0-9]+$/, 'Nomor HP hanya boleh berisi angka'),

  email: z
    .string()
    .email('Email tidak valid')
    .optional()
    .nullable()
    .or(z.literal('')),

  gender: genderEnum,

  relationship: familyRelationshipEnum,

  birth_date: z.string().optional().nullable(),
  passport_number: z.string().optional().nullable(),
  passport_expiry: z.string().optional().nullable(),
});

export const registrationSchema = z
  .object({
    id: z.string().uuid('ID harus berformat UUID').optional().or(z.literal('')),

    registration_number: z
      .string()
      .min(3, 'Nomor pendaftaran wajib diisi')
      .optional()
      .or(z.literal('')),

    schedule_id: z.string().min(1, 'Pilih paket keberangkatan yang valid'),

    agent_id: z.string().uuid().optional().nullable().or(z.literal('')),

    room_type: roomTypeEnum,

    total_price: z.number().min(0, 'Total harga tidak boleh negatif'),

    // Fully-supported registration status enum
    status: registrationStatusEnum.default('pending'),

    quota: z.number().optional().nullable(),
    booked_count: z.number().optional().nullable(),

    // Flat Jamaah Fields (Fallback untuk Single Registration)
    full_name: z.string().min(3).optional(),
    identity_number: z.string().length(16).optional(),
    phone_number: z.string().min(10).optional(),
    email: z.string().email().optional().nullable().or(z.literal('')),
    gender: genderEnum.optional(),
    nik: z.string().length(16).optional(),
    phone: z.string().min(10).optional(),
    birth_date: z.string().optional().nullable(),
    passport_number: z.string().optional().nullable(),
    passport_expiry: z.string().optional().nullable(),
    ktp_file_url: z.string().optional().nullable(),
    passport_file_url: z.string().optional().nullable(),

    family_members: z
      .array(familyMemberSchema)
      .min(1, 'Minimal 1 jamaah harus didaftarkan'),
  })
  .superRefine((data, ctx) => {
    const nikMap = new Map<string, number>();
    const emailMap = new Map<string, number>();

    data.family_members.forEach((member, index) => {
      // 1. Validasi Duplikasi NIK dalam 1 Form Pendaftaran
      if (member.identity_number) {
        const nik = member.identity_number.trim();
        if (nikMap.has(nik)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'NIK ini sama dengan anggota keluarga lain dalam form',
            path: ['family_members', index, 'identity_number'],
          });
        } else {
          nikMap.set(nik, index);
        }
      }

      // 2. Validasi Duplikasi Email dalam 1 Form Pendaftaran
      if (member.email && member.email.trim() !== '') {
        const email = member.email.trim().toLowerCase();
        if (emailMap.has(email)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Email ini sama dengan anggota keluarga lain dalam form',
            path: ['family_members', index, 'email'],
          });
        } else {
          emailMap.set(email, index);
        }
      }
    });
  });

export type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;
export type RegistrationFormInput = z.input<typeof registrationSchema>;
export type RegistrationFormValues = z.output<typeof registrationSchema>;
