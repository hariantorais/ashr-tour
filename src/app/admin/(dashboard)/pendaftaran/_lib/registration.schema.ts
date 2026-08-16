import { z } from 'zod';

// Enum Status Registrasi (Sesuaikan dengan enum DB PostgreSQL Anda)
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

// Enum Gender
export const genderEnum = z.enum(['L', 'P', 'male', 'female'], {
  message: 'Pilih jenis kelamin',
});

export const familyMemberSchema = z.object({
  id: z.string().optional(),

  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),

  // 🔑 NIK: Boleh kosong/optional, tetapi JIKA diisi wajib 16 digit angka
  identity_number: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(''))
    .refine(
      (val) => !val || (val.length === 16 && /^[0-9]+$/.test(val)),
      'NIK harus persis 16 digit angka'
    ),

  // 🔑 No HP: Boleh kosong untuk anggota keluarga anak-anak/lainnya
  phone_number: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(''))
    .refine(
      (val) =>
        !val || (val.length >= 10 && val.length <= 14 && /^[0-9]+$/.test(val)),
      'Nomor HP harus 10-14 digit angka'
    ),

  email: z
    .string()
    .email('Email tidak valid')
    .optional()
    .nullable()
    .or(z.literal('')),

  gender: genderEnum,

  relationship: familyRelationshipEnum,

  birth_date: z.string().optional().nullable().or(z.literal('')),
  passport_number: z.string().optional().nullable().or(z.literal('')),
  passport_expiry: z.string().optional().nullable().or(z.literal('')),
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

    status: registrationStatusEnum.default('pending'),

    quota: z.number().optional().nullable(),
    booked_count: z.number().optional().nullable(),

    // Flat Jamaah Fields (Fallback Single Registration)
    full_name: z.string().min(3).optional(),
    identity_number: z.string().optional(),
    phone_number: z.string().optional(),
    email: z.string().email().optional().nullable().or(z.literal('')),
    gender: genderEnum.optional(),
    nik: z.string().optional(),
    phone: z.string().optional(),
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
      // 1. Validasi Duplikasi NIK dalam 1 Form (Abaikan jika kosong)
      if (member.identity_number && member.identity_number.trim() !== '') {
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

      // 2. Validasi Duplikasi Email dalam 1 Form (Abaikan jika kosong)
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
