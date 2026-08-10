'use server';

import { createClient } from '@/lib/supabase/server';
import { scheduleSchema, type ScheduleFormValues } from '@/schemas';
import type { Database } from '@/types/database.types';

type SchedulePayload = Database['public']['Tables']['schedules']['Insert'];

export async function getSchedulesAction() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('schedules')
    .select(
      `
      id,
      package_id,
      departure_date,
      return_date,
      quota,
      remaining_quota,
      price_quad,
      price_triple,
      price_double,
      created_at,
      updated_at,
      packages (
        id,
        title,
        category,
        duration_days
      )
    `
    )
    .is('deleted_at', null)
    .order('departure_date', { ascending: true });

  if (error) {
    console.error('Error fetching schedules:', error.message);
    throw new Error(`Gagal mengambil data jadwal: ${error.message}`);
  }

  return JSON.parse(JSON.stringify(data || []));
}

export async function upsertScheduleAction(input: ScheduleFormValues) {
  const parsed = scheduleSchema.safeParse(input);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: `Validasi gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return {
      success: false,
      message: 'Sesi login tidak terverifikasi. Silakan login ulang.',
    };
  }

  const {
    id,
    package_id,
    departure_date,
    return_date,
    quota,
    remaining_quota,
    price_quad,
    price_triple,
    price_double,
  } = parsed.data;

  // Cek jadwal bentrok pada paket yang sama
  let conflictQuery = supabase
    .from('schedules')
    .select('id')
    .eq('package_id', package_id)
    .is('deleted_at', null)
    .or(
      `and(departure_date.lte.${return_date},return_date.gte.${departure_date})`
    );

  if (id) {
    conflictQuery = conflictQuery.neq('id', id);
  }

  const { data: conflicts, error: conflictError } = await conflictQuery;

  if (conflictError) {
    return {
      success: false,
      message: `Gagal mengecek bentrok jadwal: ${conflictError.message}`,
    };
  }

  if (conflicts && conflicts.length > 0) {
    return {
      success: false,
      message:
        'Tanggal keberangkatan bentrok dengan jadwal lain pada paket yang sama.',
    };
  }

  // Jika jadwal baru dibuat, remaining_quota otomatis = total quota
  const calculatedRemaining = id ? (remaining_quota ?? quota) : quota;

  const payload: SchedulePayload = {
    ...(id ? { id } : {}),
    package_id,
    departure_date,
    return_date,
    quota,
    remaining_quota: calculatedRemaining,
    price_quad,
    price_triple: price_triple || null,
    price_double: price_double || null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('schedules')
    .upsert(payload)
    .select(
      `
      id,
      package_id,
      departure_date,
      return_date,
      quota,
      remaining_quota,
      price_quad,
      price_triple,
      price_double,
      created_at,
      updated_at,
      packages (
        id,
        title,
        category,
        duration_days
      )
    `
    )
    .single();

  if (error) {
    return {
      success: false,
      message: `Database Rejected: ${error.message} (${error.code})`,
    };
  }

  return {
    success: true,
    message: 'Jadwal keberangkatan berhasil disimpan.',
    data: JSON.parse(JSON.stringify(data)),
  };
}

export async function deleteScheduleAction(id: string) {
  if (!id) return { success: false, message: 'ID Jadwal tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('schedules')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal menghapus jadwal: ${error.message}`,
    };
  }

  return { success: true, message: 'Jadwal keberangkatan berhasil dihapus.' };
}
