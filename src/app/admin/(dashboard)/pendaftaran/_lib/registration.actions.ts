'use server';

import {
  registrationSchema,
  type RegistrationFormValues,
} from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.schema';
import { decryptData, encryptData, generateHash } from '@/lib/crypto';
import { createClient } from '@/lib/supabase/server';
import { TablesInsert } from '@/types/database.types';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '../../../../../lib/supabase/admin';

export interface JamaahItemRelation {
  id: string;
  full_name: string;
  nik_encrypted: string;
  phone_encrypted: string;
  email_encrypted?: string | null;
  relationship?: string | null;
}

export interface ActionResponse {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: unknown;
}

export interface RegistrationItem {
  id: string;
  registration_number: string;
  schedule_id: string;
  agent_id?: string | null;
  room_type: 'quad' | 'triple' | 'double';
  total_amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  payment_status: 'unpaid' | 'dp_paid' | 'fully_paid' | 'refunded';
  created_at?: string;
  updated_at?: string;
  jamaah?: JamaahItemRelation[];
  schedules?: {
    id: string;
    departure_date: string;
    return_date: string;
    package_id?: string;
    packages?: {
      id: string;
      title: string;
      category: string;
    };
  };
  agents?: {
    agent_name: string;
    code: string;
  };
}

export interface PaginatedRegistrationResponse {
  data: RegistrationItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

function safeDecrypt(encryptedText: string | null | undefined): string {
  if (!encryptedText) return '';
  try {
    return decryptData(encryptedText);
  } catch {
    return encryptedText;
  }
}

/**
 * Helper: Validasi Keunikan NIK & Email di Seluruh Database Jamaah
 */
async function validateUniqueJamaahDb(
  members: Array<{
    identity_number?: string | null;
    email?: string | null;
    id?: string | null;
    [key: string]: unknown;
  }>,
  currentRegistrationId?: string
): Promise<{ valid: boolean; message?: string }> {
  const adminSupabase = createAdminClient();

  for (const m of members) {
    const rawNik = (m.identity_number || '').trim();
    const rawEmail = (m.email || '').trim();

    // 1. Cek Keunikan NIK via Hashing
    if (rawNik) {
      const nikHash = generateHash(rawNik);
      const { data: existNik } = await adminSupabase
        .from('jamaah')
        .select('id, registration_id')
        .eq('nik_hash', nikHash)
        .maybeSingle();

      if (
        existNik &&
        existNik.registration_id !== currentRegistrationId &&
        existNik.id !== m.id
      ) {
        return {
          valid: false,
          message: `NIK ${rawNik} sudah terdaftar pada transaksi pendaftaran lain.`,
        };
      }
    }

    // 2. Cek Keunikan Email via Encrypted String
    if (rawEmail) {
      const emailEncrypted = encryptData(rawEmail);
      const { data: existEmail } = await adminSupabase
        .from('jamaah')
        .select('id, registration_id')
        .eq('email_encrypted', emailEncrypted)
        .maybeSingle();

      if (
        existEmail &&
        existEmail.registration_id !== currentRegistrationId &&
        existEmail.id !== m.id
      ) {
        return {
          valid: false,
          message: `Email ${rawEmail} sudah digunakan oleh jamaah lain.`,
        };
      }
    }
  }

  return { valid: true };
}

/**
 * 1. Mendaftar Jamaah Baru / Keluarga via Backoffice Admin
 */
export async function createRegistrationByAdminAction(
  input: RegistrationFormValues
): Promise<ActionResponse> {
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: `Validasi gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const data = parsed.data;
  let membersToInsert = data.family_members || [];

  if (membersToInsert.length === 0 && data.full_name) {
    membersToInsert = [
      {
        full_name: data.full_name,
        identity_number: data.identity_number || '',
        phone_number: data.phone_number || '',
        email: data.email || '',
        gender: data.gender || 'male',
        relationship: 'head',
        birth_date: data.birth_date,
        passport_number: data.passport_number,
        passport_expiry: data.passport_expiry,
      },
    ];
  }

  // Validasi Keunikan NIK & Email ke Database
  const uniqueCheck = await validateUniqueJamaahDb(membersToInsert);
  if (!uniqueCheck.valid) {
    return { success: false, message: uniqueCheck.message };
  }

  const authSupabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await authSupabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: 'Sesi login tidak valid. Silakan login ulang.',
    };
  }

  const adminSupabase = createAdminClient();
  const regNumber = `REG-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const statusPayload: RegistrationItem['status'] =
    (data.status as RegistrationItem['status']) || 'pending';

  const { data: registration, error: regError } = await adminSupabase
    .from('registrations')
    .insert({
      registration_number: regNumber,
      schedule_id: data.schedule_id,
      room_type: data.room_type,
      total_amount: data.total_price,
      status: statusPayload,
      payment_status: 'unpaid',
      agent_id:
        data.agent_id && data.agent_id.trim() !== '' ? data.agent_id : null,
      user_id: user.id,
    })
    .select()
    .single();

  if (regError || !registration) {
    console.error('Error insert registration:', regError);
    return {
      success: false,
      message: `Gagal membuat pendaftaran: ${regError?.message || 'Database error'}`,
    };
  }

  for (const member of membersToInsert) {
    const rawNik = (member.identity_number || '').trim();
    const rawPhone = (member.phone_number || '').trim();
    const rawEmail = (member.email || '').trim();
    const rawPassport = (member.passport_number || '').trim();

    const nikEncrypted = rawNik ? encryptData(rawNik) : '';
    const phoneEncrypted = rawPhone ? encryptData(rawPhone) : '';
    const emailEncrypted = rawEmail !== '' ? encryptData(rawEmail) : '';
    const passportEncrypted =
      rawPassport !== '' ? encryptData(rawPassport) : '';

    const nikHash = generateHash(
      rawNik || `GEN-${Date.now()}-${Math.random()}`
    );

    const genderDbValue =
      member.gender === 'male' || member.gender === 'L' ? 'L' : 'P';

    const payload: TablesInsert<'jamaah'> = {
      registration_id: registration.id,
      full_name: member.full_name,
      nik_encrypted: nikEncrypted,
      nik_hash: nikHash,
      phone_encrypted: phoneEncrypted,
      email_encrypted: emailEncrypted || null,
      gender: genderDbValue,
      relationship: member.relationship || 'head',
      birth_date:
        member.birth_date && member.birth_date.trim() !== ''
          ? member.birth_date
          : new Date().toISOString().split('T')[0],
      passport_number_encrypted: passportEncrypted || null,
      passport_expiry:
        member.passport_expiry && member.passport_expiry.trim() !== ''
          ? member.passport_expiry
          : null,
      updated_at: new Date().toISOString(),
    };

    const { error: insertError } = await adminSupabase
      .from('jamaah')
      .insert(payload);

    if (insertError) {
      console.error('Error insert new jamaah:', insertError.message);
      await adminSupabase
        .from('registrations')
        .delete()
        .eq('id', registration.id);
      return {
        success: false,
        message: `Gagal menyimpan data jamaah: ${insertError.message}`,
      };
    }
  }

  // Update Kuota Jadwal
  const { data: scheduleData } = await adminSupabase
    .from('schedules')
    .select('remaining_quota')
    .eq('id', data.schedule_id)
    .single();

  if (scheduleData) {
    const newQuota = Math.max(
      0,
      scheduleData.remaining_quota - membersToInsert.length
    );
    await adminSupabase
      .from('schedules')
      .update({ remaining_quota: newQuota })
      .eq('id', data.schedule_id);
  }

  revalidatePath('/admin/jamaah');
  revalidatePath('/admin/pendaftaran');
  revalidatePath(`/admin/jadwal/${data.schedule_id}`);

  return {
    success: true,
    message: `Pendaftaran ${membersToInsert.length} jamaah berhasil dibuat.`,
    data: JSON.parse(JSON.stringify(registration)),
  };
}

/**
 * 2. Mengambil Seluruh Daftar Pendaftaran Jamaah (Non-Paginated)
 */
export async function getRegistrationsAction(): Promise<RegistrationItem[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('registrations')
    .select(
      `
      id,
      registration_number,
      schedule_id,
      agent_id,
      room_type,
      total_amount,
      status,
      payment_status,
      created_at,
      updated_at,
      jamaah (
        id,
        full_name,
        nik_encrypted,
        phone_encrypted,
        email_encrypted
      ),
      schedules (
        id,
        departure_date,
        return_date,
        packages (
          id,
          title,
          category
        )
      ),
      agents (
        agent_name,
        code
      )
    `
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching registrations:', error.message);
    throw new Error(`Gagal mengambil data pendaftaran: ${error.message}`);
  }

  const decryptedData = (data || []).map((item) => ({
    ...item,
    jamaah: item.jamaah?.map((j) => ({
      ...j,
      nik_encrypted: safeDecrypt(j.nik_encrypted),
      phone_encrypted: safeDecrypt(j.phone_encrypted),
      email_encrypted: safeDecrypt(j.email_encrypted),
    })),
  }));

  return JSON.parse(JSON.stringify(decryptedData)) as RegistrationItem[];
}

/**
 * 3. Mengambil Option Tahun & Paket (Global dari DB)
 */
export async function getRegistrationFilterOptionsAction(): Promise<{
  years: string[];
  packages: string[];
}> {
  const supabase = createAdminClient();

  const { data: schedules, error } = await supabase
    .from('schedules')
    .select(
      `
      departure_date,
      packages!inner (
        title
      )
    `
    )
    .is('deleted_at', null);

  if (error || !schedules) {
    console.error('Error fetching filter options:', error?.message);
    return { years: [new Date().getFullYear().toString()], packages: [] };
  }

  const yearsSet = new Set<string>();
  const packageSet = new Set<string>();

  yearsSet.add(new Date().getFullYear().toString());

  schedules.forEach((item) => {
    if (item.departure_date) {
      yearsSet.add(new Date(item.departure_date).getFullYear().toString());
    }
    const pkg = item.packages as unknown as { title: string } | null;
    if (pkg?.title) {
      packageSet.add(pkg.title);
    }
  });

  const years = Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  const packages = Array.from(packageSet).sort((a, b) => a.localeCompare(b));

  return { years, packages };
}

/**
 * 4. Mengambil Daftar Pendaftaran Terpaginasi dengan Parameter packageName (Teks)
 */
export async function getRegistrationsPaginatedAction({
  page = 1,
  limit = 10,
  search = '',
  status = 'all',
  roomType = 'all',
  year = 'all',
  month = 'all',
  packageName = 'all',
}: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  roomType?: string;
  year?: string;
  month?: string;
  packageName?: string;
}): Promise<PaginatedRegistrationResponse> {
  const supabase = createAdminClient();

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const packagesJoin = packageName !== 'all' ? 'packages!inner' : 'packages';
  const schedulesRelation =
    packageName !== 'all' || year !== 'all' || month !== 'all'
      ? 'schedules!inner'
      : 'schedules';

  let query = supabase
    .from('registrations')
    .select(
      `
      id,
      registration_number,
      schedule_id,
      agent_id,
      room_type,
      total_amount,
      status,
      payment_status,
      created_at,
      updated_at,
      jamaah (
        id,
        full_name,
        nik_encrypted,
        phone_encrypted,
        email_encrypted
      ),
      ${schedulesRelation} (
        id,
        departure_date,
        return_date,
        package_id,
        ${packagesJoin} (
          id,
          title,
          category
        )
      ),
      agents (
        agent_name,
        code
      )
    `,
      { count: 'exact' }
    )
    .is('deleted_at', null);

  if (status && status !== 'all') {
    query = query.eq('status', status as RegistrationItem['status']);
  }

  if (roomType && roomType !== 'all') {
    query = query.eq('room_type', roomType as RegistrationItem['room_type']);
  }

  if (packageName && packageName !== 'all') {
    query = query.eq('schedules.packages.title', packageName);
  }

  if (year && year !== 'all') {
    if (month && month !== 'all') {
      const y = parseInt(year, 10);
      const m = parseInt(month, 10);
      const startMonthDate = new Date(Date.UTC(y, m - 1, 1)).toISOString();
      const endMonthDate = new Date(
        Date.UTC(y, m, 0, 23, 59, 59, 999)
      ).toISOString();
      query = query
        .gte('schedules.departure_date', startMonthDate)
        .lte('schedules.departure_date', endMonthDate);
    } else {
      const startDate = `${year}-01-01T00:00:00.000Z`;
      const endDate = `${year}-12-31T23:59:59.999Z`;
      query = query
        .gte('schedules.departure_date', startDate)
        .lte('schedules.departure_date', endDate);
    }
  }

  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`registration_number.ilike.${term}`);
  }

  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, to)
    .returns<RegistrationItem[]>();

  if (error) {
    console.error('Error fetching paginated registrations:', error.message);
    return {
      data: [],
      meta: { total: 0, page, limit, totalPages: 0 },
    };
  }

  const rawList = data || [];

  const decryptedData = rawList.map((item) => ({
    ...item,
    jamaah: item.jamaah?.map((j) => ({
      ...j,
      nik_encrypted: safeDecrypt(j.nik_encrypted),
      phone_encrypted: safeDecrypt(j.phone_encrypted),
      email_encrypted: safeDecrypt(j.email_encrypted),
    })),
  }));

  const total = count || 0;

  return {
    data: JSON.parse(JSON.stringify(decryptedData)) as RegistrationItem[],
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * 5. Memperbarui Data Pendaftaran dan Anggota Keluarga
 */
export async function updateRegistrationAction(
  id: string,
  input: RegistrationFormValues
) {
  if (!id)
    return { success: false, message: 'ID Pendaftaran tidak ditemukan.' };

  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: `Validasi gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const adminSupabase = createAdminClient();
  const data = parsed.data;

  let membersToUpdate = data.family_members || [];
  if (membersToUpdate.length === 0 && data.full_name) {
    membersToUpdate = [
      {
        full_name: data.full_name,
        identity_number: data.identity_number || '',
        phone_number: data.phone_number || '',
        email: data.email || '',
        gender: data.gender || 'male',
        relationship: 'head',
        birth_date: data.birth_date,
        passport_number: data.passport_number,
        passport_expiry: data.passport_expiry,
      },
    ];
  }

  // 1. Validasi Keunikan NIK & Email di Database (Kecuali Registrasi Ini)
  const uniqueCheck = await validateUniqueJamaahDb(membersToUpdate, id);
  if (!uniqueCheck.valid) {
    return { success: false, message: uniqueCheck.message };
  }

  // 2. Synchronize Orphaned Members (Hapus Jamaah yang Dikeluarkan di Form)
  const { data: currentJamaah } = await adminSupabase
    .from('jamaah')
    .select('id')
    .eq('registration_id', id);

  const existingIdsInDb = (currentJamaah || []).map((j) => j.id);
  const submittedIds = membersToUpdate
    .map((m) => m.id)
    .filter((memberId): memberId is string => Boolean(memberId));

  const idsToDelete = existingIdsInDb.filter(
    (dbId) => !submittedIds.includes(dbId)
  );

  if (idsToDelete.length > 0) {
    await adminSupabase.from('jamaah').delete().in('id', idsToDelete);
  }

  // 3. Update Pendaftaran
  const updateStatusPayload: RegistrationItem['status'] =
    (data.status as RegistrationItem['status']) || 'pending';

  const { error: regError } = await adminSupabase
    .from('registrations')
    .update({
      schedule_id: data.schedule_id,
      room_type: data.room_type,
      total_amount: data.total_price,
      status: updateStatusPayload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (regError) {
    return {
      success: false,
      message: `Gagal memperbarui pendaftaran: ${regError.message}`,
    };
  }

  // 4. Upsert Data Jamaah Aktif
  for (const member of membersToUpdate) {
    const rawNik = (member.identity_number || '').trim();
    const rawPhone = (member.phone_number || '').trim();
    const rawEmail = (member.email || '').trim();
    const rawPassport = (member.passport_number || '').trim();

    const nikEncrypted = rawNik ? encryptData(rawNik) : '';
    const phoneEncrypted = rawPhone ? encryptData(rawPhone) : '';
    const emailEncrypted = rawEmail !== '' ? encryptData(rawEmail) : '';
    const passportEncrypted =
      rawPassport !== '' ? encryptData(rawPassport) : '';

    const nikHash = generateHash(
      rawNik || `GEN-${Date.now()}-${Math.random()}`
    );

    const genderDbValue =
      member.gender === 'male' || member.gender === 'L' ? 'L' : 'P';

    const payload: TablesInsert<'jamaah'> = {
      registration_id: id,
      full_name: member.full_name,
      nik_encrypted: nikEncrypted,
      nik_hash: nikHash,
      phone_encrypted: phoneEncrypted,
      email_encrypted: emailEncrypted || null,
      gender: genderDbValue,
      relationship: member.relationship || 'head',
      birth_date:
        member.birth_date && member.birth_date.trim() !== ''
          ? member.birth_date
          : new Date().toISOString().split('T')[0],
      passport_number_encrypted: passportEncrypted || null,
      passport_expiry:
        member.passport_expiry && member.passport_expiry.trim() !== ''
          ? member.passport_expiry
          : null,
      updated_at: new Date().toISOString(),
    };

    if (member.id && existingIdsInDb.includes(member.id)) {
      await adminSupabase.from('jamaah').update(payload).eq('id', member.id);
    } else {
      await adminSupabase.from('jamaah').insert(payload);
    }
  }

  revalidatePath('/admin/jamaah');
  revalidatePath('/admin/pendaftaran');

  return {
    success: true,
    message: 'Data pendaftaran rombongan berhasil diperbarui.',
  };
}

/**
 * 6. Update Status Pendaftaran
 */
export async function updateRegistrationStatusAction(
  id: string,
  status: RegistrationItem['status']
) {
  if (!id) return { success: false, message: 'ID Pendaftaran tidak valid.' };

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
    .from('registrations')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal memperbarui status: ${error.message}`,
    };
  }

  revalidatePath('/admin/pendaftaran');

  return { success: true, message: 'Status pendaftaran berhasil diperbarui.' };
}

/**
 * 7. Soft Delete Pendaftaran
 */
export async function deleteRegistrationAction(
  id: string
): Promise<ActionResponse> {
  try {
    const adminSupabase = createAdminClient();

    const { data: reg, error: fetchError } = await adminSupabase
      .from('registrations')
      .select('schedule_id, jamaah(id)')
      .eq('id', id)
      .single();

    if (fetchError || !reg) {
      return { success: false, message: 'Data pendaftaran tidak ditemukan.' };
    }

    const jamaahCount = reg.jamaah?.length || 1;

    await adminSupabase.from('jamaah').delete().eq('registration_id', id);

    const { error: regError } = await adminSupabase
      .from('registrations')
      .delete()
      .eq('id', id);

    if (regError) {
      return {
        success: false,
        message: `Gagal menghapus: ${regError.message}`,
      };
    }

    if (reg.schedule_id) {
      const { data: schedule } = await adminSupabase
        .from('schedules')
        .select('remaining_quota')
        .eq('id', reg.schedule_id)
        .single();

      if (schedule) {
        await adminSupabase
          .from('schedules')
          .update({
            remaining_quota: schedule.remaining_quota + jamaahCount,
            updated_at: new Date().toISOString(),
          })
          .eq('id', reg.schedule_id);
      }
    }

    return {
      success: true,
      message: 'Pendaftaran dihapus dan kuota telah diperbarui.',
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan sistem.';
    return { success: false, message };
  }
}
