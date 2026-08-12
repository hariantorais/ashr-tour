'use server';

import { QuickRegistrationFormValues } from '@/app/admin/(dashboard)/jadwal/[id]/_components/FamilyMemberCard';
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
import { revalidatePath } from 'next/cache';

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

// Type definisi khusus untuk hasil query join registrasi
export type RegistrationQueryResult = Pick<
  Tables<'registrations'>,
  | 'id'
  | 'registration_number'
  | 'room_type'
  | 'total_amount'
  | 'payment_status'
  | 'status'
  | 'created_at'
  | 'user_id'
> & {
  profiles: Pick<Tables<'profiles'>, 'full_name'> | null;
  schedules: {
    packages: Pick<Tables<'packages'>, 'title'> | null;
  } | null;
  jamaah: Array<Pick<Tables<'jamaah'>, 'id' | 'full_name' | 'gender'>>;
};

// ==========================================
// BAGIAN 1: MANAJEMEN JADWAL (SCHEDULES)
// ==========================================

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

// ==========================================
// BAGIAN 2: MANAJEMEN PENDAFTARAN & JAMAAH
// ==========================================

export async function getRegistrationsByScheduleAction(scheduleId: string) {
  if (!scheduleId) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('registrations')
    .select(
      `
      id,
      registration_number,
      room_type,
      total_amount,
      payment_status,
      status,
      created_at,
      user_id,
      profiles (
        full_name
      ),
      schedules (
        packages (
          title
        )
      ),
      jamaah (
        id,
        full_name,
        gender
      )
    `
    )
    .eq('schedule_id', scheduleId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching registrations:', error.message);
    return [];
  }

  const rawData = (data || []) as unknown as RegistrationQueryResult[];

  const formattedData = rawData.map((item) => ({
    id: item.id,
    registration_number: item.registration_number,
    user_name:
      item.profiles?.full_name ||
      item.jamaah?.[0]?.full_name ||
      'Jamaah (Input Manual)',
    package_name: item.schedules?.packages?.title || '-',
    room_type: item.room_type,
    total_amount: item.total_amount || 0,
    payment_status: item.payment_status,
    status: item.status,
    created_at: item.created_at,
  }));

  return JSON.parse(JSON.stringify(formattedData));
}

export async function createQuickRegistrationAction({
  schedule_id,
  room_type,
  family_members,
}: QuickRegistrationFormValues & { schedule_id: string }) {
  if (!schedule_id || !family_members || family_members.length === 0) {
    return {
      success: false,
      message: 'Data jamaah tidak boleh kosong.',
    };
  }

  const adminSupabase = createAdminClient();

  const { data: schedule, error: schedErr } = await adminSupabase
    .from('schedules')
    .select('price_quad, price_triple, price_double, remaining_quota')
    .eq('id', schedule_id)
    .single();

  if (schedErr || !schedule) {
    return {
      success: false,
      message: 'Jadwal keberangkatan tidak ditemukan.',
    };
  }

  const memberCount = family_members.length;
  if (schedule.remaining_quota < memberCount) {
    return {
      success: false,
      message: `Kuota tidak mencukupi. Sisa kuota: ${schedule.remaining_quota} jamaah.`,
    };
  }

  let pricePerPerson = schedule.price_quad;
  if (room_type === 'triple' && schedule.price_triple) {
    pricePerPerson = schedule.price_triple;
  } else if (room_type === 'double' && schedule.price_double) {
    pricePerPerson = schedule.price_double;
  }
  const totalAmount = pricePerPerson * memberCount;

  const regNumber = `REG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const insertRegistrationPayload: TablesInsert<'registrations'> = {
    schedule_id,
    registration_number: regNumber,
    room_type,
    total_amount: totalAmount,
    payment_status: 'unpaid',
    status: 'approved',
  };

  const { data: registration, error: regErr } = await adminSupabase
    .from('registrations')
    .insert(insertRegistrationPayload)
    .select()
    .single();

  if (regErr || !registration) {
    return {
      success: false,
      message: `Gagal membuat pendaftaran: ${regErr?.message}`,
    };
  }

  const jamaahPayload: TablesInsert<'jamaah'>[] = family_members.map((m) => ({
    registration_id: registration.id,
    full_name: m.full_name,
    nik_encrypted: m.identity_number,
    phone_encrypted: m.phone_number,
    email_encrypted: '-',
    gender: m.gender,
  }));

  const { error: jamaahErr } = await adminSupabase
    .from('jamaah')
    .insert(jamaahPayload);

  if (jamaahErr) {
    return {
      success: false,
      message: `Gagal menyimpan data jamaah: ${jamaahErr.message}`,
    };
  }

  await adminSupabase
    .from('schedules')
    .update({
      remaining_quota: schedule.remaining_quota - memberCount,
      updated_at: new Date().toISOString(),
    })
    .eq('id', schedule_id);

  revalidatePath(`/admin/jadwal/${schedule_id}`);

  return {
    success: true,
    message: 'Data jamaah berhasil didaftarkan.',
    data: registration,
  };
}
