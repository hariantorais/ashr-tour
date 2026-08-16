import { z } from 'zod';

export const createGroupSchema = z.object({
  schedule_id: z.string().min(1, 'Jadwal keberangkatan wajib dipilih'),
  name: z.string().min(2, 'Nama rombongan minimal 2 karakter'),
  group_type: z.string().min(1, 'Kategori grup wajib diisi atau dipilih'),
  capacity: z.number().min(1, 'Kapasitas minimal 1 orang'),
  flight_id: z.string().optional().nullable(),
  hotel_makkah_id: z.string().optional().nullable(),
  hotel_madinah_id: z.string().optional().nullable(),
  leader_name: z.string().optional().nullable(),
  guide_name: z.string().optional().nullable(),
  notes: z.string().optional().or(z.literal('')),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;

export const updateGroupSchema = createGroupSchema.extend({
  id: z.string().min(1, 'ID Rombongan tidak valid atau tidak ditemukan'),
});

export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;

export const assignJamaahGroupSchema = z.object({
  group_id: z.string().min(1, 'ID Rombongan tidak valid'),
  jamaah_ids: z
    .array(z.string().min(1))
    .min(1, 'Pilih minimal 1 jamaah untuk dimasukkan ke rombongan'),
});

export type AssignJamaahGroupInput = z.infer<typeof assignJamaahGroupSchema>;

// Skema untuk Room Allocation (Sub-Modul 8.2 Hotel Rooming)
export const roomAllocationSchema = z.object({
  group_id: z.string().min(1, 'ID Rombongan tidak valid'),
  hotel_id: z.string().min(1, 'Hotel wajib dipilih'),
  jamaah_id: z.string().min(1, 'Jamaah wajib dipilih'),
  room_number: z.string().min(1, 'Nomor kamar wajib diisi'),
  room_type: z.enum(['DOUBLE', 'TRIPLE', 'QUAD', 'SUITE', 'SINGLE'], {
    message: 'Tipe kamar tidak valid',
  }),
});

export type RoomAllocationInput = z.infer<typeof roomAllocationSchema>;
