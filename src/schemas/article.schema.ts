import { z } from 'zod';

const uuidRegex =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const articleSchema = z.object({
  id: z
    .string()
    .regex(uuidRegex, 'ID harus berformat UUID')
    .optional()
    .or(z.literal(''))
    .or(z.null())
    .transform((val) => (val && val.trim() !== '' ? val : undefined)),
  title: z.string().min(5, 'Judul artikel minimal 5 karakter'),
  slug: z
    .string()
    .min(3, 'Slug minimal 3 karakter')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Format slug harus lowercase dan menggunakan tanda hubung (-)'
    ),
  category: z.string().min(1, 'Pilih kategori artikel'),
  excerpt: z
    .string()
    .min(10, 'Ringkasan artikel minimal 10 karakter')
    .max(300, 'Ringkasan maksimal 300 karakter'),
  content: z.string().min(20, 'Konten artikel minimal 20 karakter'),
  cover_image_url: z
    .string()
    .url('URL gambar tidak valid')
    .optional()
    .nullable()
    .or(z.literal('')),
  is_published: z.boolean().default(false),
  author_name: z
    .string()
    .min(2, 'Nama penulis minimal 2 karakter')
    .default('Admin Travel'),
});

export type ArticleFormValues = z.infer<typeof articleSchema>;
