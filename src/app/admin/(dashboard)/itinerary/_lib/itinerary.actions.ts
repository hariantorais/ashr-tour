'use server';

import { createClient } from '@/lib/supabase/server';
import { itinerarySchema, type ItineraryFormValues } from '@/schemas';

export interface ItineraryItem {
  id: string;
  schedule_id: string;
  day_number: number;
  title: string;
  description: string;
  location?: string | null;
  created_at?: string;
  updated_at?: string;
}

export async function getItinerariesByScheduleAction(scheduleId: string) {
  if (!scheduleId) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('itineraries')
    .select(
      'id, schedule_id, day_number, title, description, location, created_at, updated_at'
    )
    .eq('schedule_id', scheduleId)
    .order('day_number', { ascending: true });

  if (error) {
    console.error('Error fetching itineraries:', error.message);
    throw new Error(`Gagal mengambil data itinerary: ${error.message}`);
  }

  return JSON.parse(JSON.stringify(data || []));
}

export async function upsertItineraryAction(input: ItineraryFormValues) {
  const parsed = itinerarySchema.safeParse(input);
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

  const { id, schedule_id, day_number, title, description, location } =
    parsed.data;

  // 💡 Pisahkan `.update()` dan `.insert()` secara eksplisit
  // Jangan kirim `updated_at` manual agar tidak memicu infinite loop pada trigger PostgreSQL
  if (id && id.trim() !== '') {
    const { data, error } = await supabase
      .from('itineraries')
      .update({
        day_number,
        title,
        description,
        location: location || null,
      })
      .eq('id', id)
      .select(
        'id, schedule_id, day_number, title, description, location, created_at, updated_at'
      )
      .single();

    if (error) {
      return {
        success: false,
        message: `Gagal memperbarui itinerary: ${error.message} (${error.code})`,
      };
    }

    return {
      success: true,
      message: 'Data itinerary berhasil diperbarui.',
      data: JSON.parse(JSON.stringify(data)),
    };
  }

  // Insert Baru
  const { data, error } = await supabase
    .from('itineraries')
    .insert({
      schedule_id,
      day_number,
      title,
      description,
      location: location || null,
    })
    .select(
      'id, schedule_id, day_number, title, description, location, created_at, updated_at'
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
    message: 'Data itinerary berhasil disimpan.',
    data: JSON.parse(JSON.stringify(data)),
  };
}

export async function deleteItineraryAction(id: string) {
  if (!id) return { success: false, message: 'ID Itinerary tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase.from('itineraries').delete().eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal menghapus itinerary: ${error.message}`,
    };
  }

  return { success: true, message: 'Hari kegiatan berhasil dihapus.' };
}
