import { z } from 'zod';

// Regex fleksibel yang menerima semua bentuk UUID 8-4-4-4-12
const uuidRegex =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const packageSchema = z.object({
  id: z
    .preprocess(
      (val) => (typeof val === 'string' && val.trim() !== '' ? val : undefined),
      z.string().regex(uuidRegex, 'ID harus berformat UUID').optional()
    )
    .optional(),

  title: z.string().min(3, 'Judul paket minimal 3 karakter'),
  slug: z.string().min(3, 'Slug minimal 3 karakter'),
  category: z.string().min(2, 'Kategori paket wajib diisi'),
  duration_days: z.coerce.number().int().min(1, 'Durasi minimal 1 hari'),
  base_price: z.coerce.number().min(0, 'Harga dasar tidak boleh negatif'),
  description: z.string().optional().nullable(),
  ebrochure_url: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() !== '' ? val : null),
    z.string().url('URL PDF tidak valid').nullable().optional()
  ),
});

export type PackageFormValues = z.infer<typeof packageSchema>;
