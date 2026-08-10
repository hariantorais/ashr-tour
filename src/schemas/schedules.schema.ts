import { z } from 'zod';

const uuidRegex =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const scheduleSchema = z
  .object({
    id: z
      .string()
      .regex(uuidRegex, 'ID harus berformat UUID')
      .optional()
      .or(z.literal(''))
      .or(z.null())
      .transform((val) => (val && val.trim() !== '' ? val : undefined)),
    package_id: z.string().uuid('Pilih paket umroh yang valid'),
    departure_date: z.string().min(1, 'Tanggal keberangkatan wajib diisi'),
    return_date: z.string().min(1, 'Tanggal kepulangan wajib diisi'),
    quota: z.coerce.number().int().min(1, 'Kuota minimal 1 jamaah'),
    remaining_quota: z.coerce
      .number()
      .int()
      .min(0, 'Sisa kuota tidak boleh negatif'),
    price_quad: z.coerce.number().min(0, 'Harga Quad wajib diisi'),
    price_triple: z.coerce.number().min(0).optional().nullable(),
    price_double: z.coerce.number().min(0).optional().nullable(),
  })
  .refine(
    (data) => new Date(data.return_date) > new Date(data.departure_date),
    {
      message: 'Tanggal kepulangan harus setelah tanggal keberangkatan',
      path: ['return_date'],
    }
  );

export type ScheduleFormValues = z.infer<typeof scheduleSchema>;
