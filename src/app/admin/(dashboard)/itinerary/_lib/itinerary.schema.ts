import { z } from 'zod';

const uuidRegex =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const itinerarySchema = z.object({
  id: z
    .string()
    .regex(uuidRegex, 'ID harus berformat UUID')
    .optional()
    .or(z.literal(''))
    .or(z.null())
    .transform((val) => (val && val.trim() !== '' ? val : undefined)),
  schedule_id: z.string().uuid('Pilih jadwal keberangkatan yang valid'),
  day_number: z.coerce.number().int().min(1, 'Nomor hari minimal 1'),
  title: z.string().min(3, 'Judul kegiatan minimal 3 karakter'),
  description: z.string().min(5, 'Deskripsi kegiatan minimal 5 karakter'),
  location: z.string().optional().nullable(),
});

export type ItineraryFormValues = z.infer<typeof itinerarySchema>;
