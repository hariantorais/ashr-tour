import { z } from 'zod';

export const PackageSchema = z.object({
  title: z.string().min(3, 'Judul paket minimal 3 karakter'),
  slug: z.string().min(3),
  category: z.enum(['Reguler', 'VIP', 'Plus Turki', 'Ramadhan']),
  duration_days: z.number().int().positive(),
  base_price: z.number().positive('Harga dasar harus bernilai positif'),
  description: z.string().optional(),
  ebrochure_url: z.string().url('URL e-brochure tidak valid').optional(),
});

export type PackageInput = z.infer<typeof PackageSchema>;
