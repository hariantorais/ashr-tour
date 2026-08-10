'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getSchedules() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('schedules')
    .select('*, packages(name)')
    .order('departure_date', { ascending: true });

  if (error) throw new Error(`Gagal mengambil jadwal: ${error.message}`);
  return data;
}

export async function createSchedule(input: {
  package_id: string;
  departure_date: string;
  return_date: string;
  quota: number;
}) {
  const supabase = await createClient();

  // Validasi Tanggal Bentrok untuk Paket yang sama
  const { data: overlapping } = await supabase
    .from('schedules')
    .select('id')
    .eq('package_id', input.package_id)
    .or(
      `departure_date.eq.${input.departure_date},return_date.eq.${input.return_date}`
    )
    .maybeSingle();

  if (overlapping) {
    return {
      success: false,
      message:
        'Jadwal keberangkatan atau kepulangan bentrok dengan jadwal lain.',
    };
  }

  const { error } = await supabase.from('schedules').insert({
    package_id: input.package_id,
    departure_date: input.departure_date,
    return_date: input.return_date,
    quota: input.quota,
    booked_quota: 0,
    status: 'OPEN',
  });

  if (error) return { success: false, message: error.message };

  revalidatePath('/admin/jadwal');
  return {
    success: true,
    message: 'Jadwal keberangkatan berhasil ditambahkan.',
  };
}
