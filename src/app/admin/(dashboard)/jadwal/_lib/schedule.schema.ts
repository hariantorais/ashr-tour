import { z } from 'zod';

export const scheduleSchema = z.object({
  id: z.string().optional(),
  package_id: z.string().min(1, 'Paket umrah harus dipilih'),
  departure_date: z.string().min(1, 'Tanggal keberangkatan harus diisi'),
  return_date: z.string().min(1, 'Tanggal kepulangan harus diisi'),
  price_quad: z.number().min(1000000, 'Harga Quad tidak valid'),
  price_triple: z
    .number()
    .min(1000000, 'Harga Triple tidak valid')
    .optional()
    .nullable(),
  price_double: z
    .number()
    .min(1000000, 'Harga Double tidak valid')
    .optional()
    .nullable(),
  quota: z.number().min(1, 'Kuota minimal 1 orang'),
  remaining_quota: z.number().min(0).optional(),
  ebrochure_url: z.string().optional().nullable(),
});

export type ScheduleFormValues = z.infer<typeof scheduleSchema>;
