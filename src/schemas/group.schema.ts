import { z } from 'zod';

export const createGroupSchema = z.object({
  schedule_id: z.string().uuid('Jadwal keberangkatan wajib dipilih'),
  name: z.string().min(2, 'Nama grup minimal 2 karakter'),
  group_type: z.enum(['bus', 'room', 'bimbingan', 'other'], {
    message: 'Kategori grup tidak valid',
  }),
  capacity: z.number().min(1, 'Kapasitas minimal 1 orang'),
  notes: z.string().optional().or(z.literal('')),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;

export const assignJamaahGroupSchema = z.object({
  group_id: z.string().uuid('ID Grup tidak valid'),
  jamaah_ids: z
    .array(z.string().uuid())
    .min(1, 'Pilih minimal 1 jamaah untuk dimasukkan ke grup'),
});

export type AssignJamaahGroupInput = z.infer<typeof assignJamaahGroupSchema>;
