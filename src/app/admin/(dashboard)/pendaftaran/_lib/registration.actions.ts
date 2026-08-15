'use server';

import {
  registrationSchema,
  type RegistrationFormValues,
} from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.schema';
import { decryptData, encryptData, generateHash } from '@/lib/crypto';
import { createClient } from '@/lib/supabase/server';
import { TablesInsert } from '@/types/database.types'; // Sesuaikan lokasi database.types.ts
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
    packages?: {
      title: string;
      category: string;
    };
  };
  agents?: {
    agent_name: string;
    code: string;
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
  const data = parsed.data;

  const regNumber = `REG-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Insert ke Tabel Registrations
  const { data: registration, error: regError } = await adminSupabase
    .from('registrations')
    .insert({
      registration_number: regNumber,
      schedule_id: data.schedule_id,
      room_type: data.room_type,
      total_amount: data.total_price,
      status: data.status || 'pending',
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

  // Insert/Link Data Jamaah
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

    // Generate Blind Index Hash untuk memuaskan NOT NULL constraint
    const nikHash = generateHash(
      rawNik || `GEN-${Date.now()}-${Math.random()}`
    );

    let existingJamaahId: string | null = null;

    if (nikHash) {
      const { data: existNik } = await adminSupabase
        .from('jamaah')
        .select('id')
        .eq('nik_hash', nikHash)
        .maybeSingle();

      if (existNik) existingJamaahId = existNik.id;
    }

    if (!existingJamaahId && passportEncrypted) {
      const { data: existPassport } = await adminSupabase
        .from('jamaah')
        .select('id')
        .eq('passport_number_encrypted', passportEncrypted)
        .maybeSingle();

      if (existPassport) existingJamaahId = existPassport.id;
    }

    // Payload dengan tipe bawaan Supabase
    const payload: TablesInsert<'jamaah'> = {
      registration_id: registration.id,
      full_name: member.full_name,
      nik_encrypted: nikEncrypted,
      nik_hash: nikHash, // ✅ Mengisi kolom NOT NULL
      phone_encrypted: phoneEncrypted,
      email_encrypted: emailEncrypted || null,
      gender: member.gender === 'male' ? 'L' : 'P',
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

    if (existingJamaahId) {
      const { error: updateError } = await adminSupabase
        .from('jamaah')
        .update(payload)
        .eq('id', existingJamaahId);

      if (updateError) {
        console.error('Error update existing jamaah:', updateError.message);
      }
    } else {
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
  }

  // Update Kuota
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
 * 2. Mengambil Seluruh Daftar Pendaftaran Jamaah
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

  return JSON.parse(JSON.stringify(decryptedData));
}

/**
 * 3. Memperbarui Data Pendaftaran dan Anggota Keluarga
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

  const { error: regError } = await adminSupabase
    .from('registrations')
    .update({
      schedule_id: data.schedule_id,
      room_type: data.room_type,
      total_amount: data.total_price,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (regError) {
    return {
      success: false,
      message: `Gagal memperbarui pendaftaran: ${regError.message}`,
    };
  }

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

    let existingJamaahId: string | null = null;

    if (nikHash) {
      const { data: existNik } = await adminSupabase
        .from('jamaah')
        .select('id')
        .eq('nik_hash', nikHash)
        .maybeSingle();

      if (existNik) existingJamaahId = existNik.id;
    }

    if (!existingJamaahId && passportEncrypted) {
      const { data: existPassport } = await adminSupabase
        .from('jamaah')
        .select('id')
        .eq('passport_number_encrypted', passportEncrypted)
        .maybeSingle();

      if (existPassport) existingJamaahId = existPassport.id;
    }

    const payload: TablesInsert<'jamaah'> = {
      registration_id: id,
      full_name: member.full_name,
      nik_encrypted: nikEncrypted,
      nik_hash: nikHash,
      phone_encrypted: phoneEncrypted,
      email_encrypted: emailEncrypted || null,
      gender: member.gender === 'male' ? 'L' : 'P',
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

    if (existingJamaahId) {
      await adminSupabase
        .from('jamaah')
        .update(payload)
        .eq('id', existingJamaahId);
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
 * 4. Update Status Pendaftaran
 */
export async function updateRegistrationStatusAction(
  id: string,
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'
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
 * 5. Soft Delete Pendaftaran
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
      message: 'Pendaftaran dihapus dan kuota jadwal telah diperbarui.',
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan sistem.';
    return { success: false, message };
  }
}
