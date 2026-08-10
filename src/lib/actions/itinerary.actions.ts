'use server';

import { createClient } from '@/lib/supabase/server';
import { itinerarySchema, type ItineraryFormValues } from '@/schemas';

// Tipe eksplisit untuk Payload Insert/Update Itinerary
export interface ItineraryInsertPayload {
  id?: string;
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

export async function autoGenerateItineraryDaysAction(
  scheduleId: string,
  totalDays: number
) {
  if (!scheduleId || !totalDays) {
    return {
      success: false,
      message: 'Schedule ID dan total hari tidak valid.',
    };
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from('itineraries')
    .select('id')
    .eq('schedule_id', scheduleId);

  if (existing && existing.length > 0) {
    return {
      success: false,
      message: 'Jadwal ini sudah memiliki rincian itinerary.',
    };
  }

  const payloadList: ItineraryInsertPayload[] = Array.from(
    { length: totalDays },
    (_, i) => ({
      schedule_id: scheduleId,
      day_number: i + 1,
      title: `Kegiatan Hari ke-${i + 1}`,
      description: `Rincian jadwal dan panduan manasik/ziarah untuk Hari ke-${i + 1}.`,
      location:
        i === 0
          ? 'Bandara Soekarno-Hatta (CGK)'
          : i === totalDays - 1
            ? 'Kepulangan (JED -> CGK)'
            : 'Mekkah / Madinah',
    })
  );

  const { error } = await supabase.from('itineraries').insert(payloadList);

  if (error) {
    return {
      success: false,
      message: `Gagal membuat template: ${error.message}`,
    };
  }

  return {
    success: true,
    message: `Berhasil membuat ${totalDays} hari template itinerary.`,
  };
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

  const payload: ItineraryInsertPayload = {
    ...(id ? { id } : {}),
    schedule_id,
    day_number,
    title,
    description,
    location: location || null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('itineraries')
    .upsert(payload)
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
