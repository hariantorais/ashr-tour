'use server';

import { decryptData, encryptData } from '@/lib/security/encryption';
import { createClient } from '@/lib/supabase/server';
import {
  registrationSchema,
  type RegistrationFormValues,
} from '@/schemas/registration.schema';
import { revalidatePath } from 'next/cache';

export interface JamaahItemRelation {
  id: string;
  full_name: string;
  nik_encrypted: string;
  phone_encrypted: string;
  email_encrypted?: string | null;
  relationship?: string | null;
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
 * 1. Mendaftar Jamaah Baru / Keluarga via Backoffice Admin (dengan Auto-Link NIK/Paspor)
 */
export async function createRegistrationByAdminAction(
  input: RegistrationFormValues
) {
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: `Validasi gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const supabase = await createClient();
  const data = parsed.data;

  const regNumber = `REG-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  // A. Simpan ke Tabel Registrations
  const { data: registration, error: regError } = await supabase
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

  // B. Olah jamaah: Apakah dari array family_members ATAU single input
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

  // C. Simpan / Auto-Link Jamaah ke Master Data
  for (const member of membersToInsert) {
    const rawNik = member.identity_number || '';
    const rawPhone = member.phone_number || '';
    const rawEmail = member.email || '';
    const rawPassport = member.passport_number || '';

    const nikEncrypted = rawNik ? encryptData(rawNik) : '';
    const phoneEncrypted = rawPhone ? encryptData(rawPhone) : '';
    const emailEncrypted =
      rawEmail.trim() !== '' ? encryptData(rawEmail.trim()) : null;
    const passportEncrypted =
      rawPassport.trim() !== '' ? encryptData(rawPassport.trim()) : null;

    let existingJamaahId: string | null = null;

    if (rawNik) {
      const { data: existNik } = await supabase
        .from('jamaah')
        .select('id')
        .eq('nik_encrypted', nikEncrypted)
        .maybeSingle();

      if (existNik) existingJamaahId = existNik.id;
    }

    if (!existingJamaahId && rawPassport) {
      const { data: existPassport } = await supabase
        .from('jamaah')
        .select('id')
        .eq('passport_number_encrypted', passportEncrypted)
        .maybeSingle();

      if (existPassport) existingJamaahId = existPassport.id;
    }

    const payload = {
      registration_id: registration.id,
      full_name: member.full_name,
      nik_encrypted: nikEncrypted,
      phone_encrypted: phoneEncrypted,
      email_encrypted: emailEncrypted,
      gender: member.gender === 'male' ? 'L' : 'P',
      birth_date:
        member.birth_date && member.birth_date.trim() !== ''
          ? member.birth_date
          : new Date().toISOString().split('T')[0],
      passport_number_encrypted: passportEncrypted,
      passport_expiry:
        member.passport_expiry && member.passport_expiry.trim() !== ''
          ? member.passport_expiry
          : null,
      updated_at: new Date().toISOString(),
    };

    if (existingJamaahId) {
      const { error: updateError } = await supabase
        .from('jamaah')
        .update(payload)
        .eq('id', existingJamaahId);

      if (updateError) {
        console.error('Error update existing jamaah:', updateError.message);
      }
    } else {
      const { error: insertError } = await supabase
        .from('jamaah')
        .insert(payload);

      if (insertError) {
        console.error('Error insert new jamaah:', insertError.message);
        await supabase.from('registrations').delete().eq('id', registration.id);
        return {
          success: false,
          message: `Gagal menyimpan data jamaah: ${insertError.message}`,
        };
      }
    }
  }

  revalidatePath('/admin/jamaah');
  revalidatePath('/admin/pendaftaran');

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
  const supabase = await createClient();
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

  const supabase = await createClient();
  const data = parsed.data;

  // A. Update data utama pendaftaran
  const { error: regError } = await supabase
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

  // B. Olah jamaah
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
    const rawNik = member.identity_number || '';
    const rawPhone = member.phone_number || '';
    const rawEmail = member.email || '';
    const rawPassport = member.passport_number || '';

    const nikEncrypted = rawNik ? encryptData(rawNik) : '';
    const phoneEncrypted = rawPhone ? encryptData(rawPhone) : '';
    const emailEncrypted =
      rawEmail.trim() !== '' ? encryptData(rawEmail.trim()) : null;
    const passportEncrypted =
      rawPassport.trim() !== '' ? encryptData(rawPassport.trim()) : null;

    let existingJamaahId: string | null = null;

    if (rawNik) {
      const { data: existNik } = await supabase
        .from('jamaah')
        .select('id')
        .eq('nik_encrypted', nikEncrypted)
        .maybeSingle();

      if (existNik) existingJamaahId = existNik.id;
    }

    if (!existingJamaahId && rawPassport) {
      const { data: existPassport } = await supabase
        .from('jamaah')
        .select('id')
        .eq('passport_number_encrypted', passportEncrypted)
        .maybeSingle();

      if (existPassport) existingJamaahId = existPassport.id;
    }

    const payload = {
      registration_id: id,
      full_name: member.full_name,
      nik_encrypted: nikEncrypted,
      phone_encrypted: phoneEncrypted,
      email_encrypted: emailEncrypted,
      gender: member.gender === 'male' ? 'L' : 'P',
      birth_date:
        member.birth_date && member.birth_date.trim() !== ''
          ? member.birth_date
          : undefined,
      passport_number_encrypted: passportEncrypted,
      passport_expiry:
        member.passport_expiry && member.passport_expiry.trim() !== ''
          ? member.passport_expiry
          : null,
      updated_at: new Date().toISOString(),
    };

    if (existingJamaahId) {
      await supabase.from('jamaah').update(payload).eq('id', existingJamaahId);
    } else {
      await supabase.from('jamaah').insert(payload);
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

  const supabase = await createClient();
  const { error } = await supabase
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
export async function deleteRegistrationAction(id: string) {
  if (!id) return { success: false, message: 'ID Pendaftaran tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('registrations')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal menghapus pendaftaran: ${error.message}`,
    };
  }

  revalidatePath('/admin/pendaftaran');

  return { success: true, message: 'Pendaftaran berhasil dihapus.' };
}
