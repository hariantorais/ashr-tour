'use server';

import {
  scheduleSchema,
  type ScheduleFormValues,
} from '@/app/admin/(dashboard)/jadwal/_lib/schedule.schema';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from '@/types/database.types';

export type ScheduleWithPackage = Pick<
  Tables<'schedules'>,
  | 'id'
  | 'package_id'
  | 'departure_date'
  | 'return_date'
  | 'price_quad'
  | 'price_triple'
  | 'price_double'
  | 'quota'
  | 'remaining_quota'
  | 'ebrochure_url'
  | 'created_at'
  | 'updated_at'
> & {
  packages: Pick<
    Tables<'packages'>,
    'title' | 'category' | 'duration_days'
  > | null;
};

export type ScheduleItem = ScheduleWithPackage;

export async function getSchedulesAction(): Promise<ScheduleWithPackage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('schedules')
    .select(
      `
      id,
      package_id,
      departure_date,
      return_date,
      price_quad,
      price_triple,
      price_double,
      quota,
      remaining_quota,
      ebrochure_url,
      created_at,
      updated_at,
      packages (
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

  return JSON.parse(JSON.stringify(data || [])) as ScheduleWithPackage[];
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

  const authSupabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await authSupabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: 'Sesi login tidak terverifikasi. Silakan login ulang.',
    };
  }

  const adminSupabase = createAdminClient();
  const { id, quota, departure_date, return_date, ...payload } = parsed.data;

  if (id) {
    // === UPDATE ===
    const updatePayload: TablesUpdate<'schedules'> = {
      ...payload,
      departure_date,
      return_date,
      quota,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await adminSupabase
      .from('schedules')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        message: `Gagal memperbarui jadwal: ${error.message}`,
      };
    }

    return {
      success: true,
      message: 'Jadwal berhasil diperbarui.',
      data: JSON.parse(JSON.stringify(data)) as Tables<'schedules'>,
    };
  } else {
    // === INSERT ===
    const insertPayload: TablesInsert<'schedules'> = {
      ...payload,
      departure_date,
      return_date,
      quota,
      remaining_quota: quota,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await adminSupabase
      .from('schedules')
      .insert(insertPayload)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        message: `Gagal menambahkan jadwal: ${error.message}`,
      };
    }

    return {
      success: true,
      message: 'Jadwal berhasil ditambahkan.',
      data: JSON.parse(JSON.stringify(data)) as Tables<'schedules'>,
    };
  }
}

export async function deleteScheduleAction(id: string) {
  if (!id) return { success: false, message: 'ID Jadwal tidak valid.' };

  const adminSupabase = createAdminClient();

  const { count: registrationCount, error: regErr } = await adminSupabase
    .from('registrations')
    .select('id', { count: 'exact', head: true })
    .eq('schedule_id', id)
    .is('deleted_at', null);

  if (regErr) {
    return {
      success: false,
      message: `Gagal mengecek data pendaftaran: ${regErr.message}`,
    };
  }

  if (registrationCount && registrationCount > 0) {
    return {
      success: false,
      message: `Jadwal tidak dapat dihapus karena sudah ada ${registrationCount} pendaftaran jamaah terikat.`,
    };
  }

  const { error } = await adminSupabase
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

// Tambahkan fungsi ini di src/lib/actions/schedule.actions.ts:

export async function getScheduleByIdAction(
  id: string
): Promise<ScheduleWithPackage | null> {
  if (!id) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('schedules')
    .select(
      `
      id,
      package_id,
      departure_date,
      return_date,
      price_quad,
      price_triple,
      price_double,
      quota,
      remaining_quota,
      ebrochure_url,
      created_at,
      updated_at,
      packages (
        title,
        category,
        duration_days
      )
    `
    )
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) {
    console.error('Error fetching schedule detail:', error.message);
    throw new Error(`Gagal mengambil detail jadwal: ${error.message}`);
  }

  return JSON.parse(JSON.stringify(data)) as ScheduleWithPackage | null;
}
