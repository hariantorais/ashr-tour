'use server';

import { decryptData, encryptData, generateHash } from '@/lib/crypto';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { jamaahSchema, type JamaahFormValues } from './jamaah.schema';

export interface JamaahDetailItem {
  id: string;
  registration_id?: string | null;
  full_name: string;
  nik: string;
  phone: string;
  gender: 'L' | 'P';
  birth_date: string;
  passport_number?: string;
  passport_expiry?: string;
  email?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  nik_encrypted?: string;
  phone_encrypted?: string;
  passport_number_encrypted?: string;
  ktp_file_url?: string | null;
  passport_file_url?: string | null;
  photo_file_url?: string | null;
  created_at?: string;
  registrations?: {
    registration_number: string;
    status?: string;
    schedules?: {
      departure_date?: string;
      packages?: {
        title: string;
      } | null;
    } | null;
  } | null;
}

interface SupabasePackageRelation {
  title: string;
}

interface SupabaseScheduleRelation {
  departure_date?: string;
  packages?: SupabasePackageRelation | SupabasePackageRelation[] | null;
}

interface SupabaseRegistrationRelation {
  registration_number: string;
  status?: string;
  schedules?: SupabaseScheduleRelation | SupabaseScheduleRelation[] | null;
}

interface SupabaseJamaahRawRow {
  id: string;
  registration_id: string | null;
  full_name: string;
  nik_encrypted: string;
  phone_encrypted: string;
  email_encrypted?: string | null;
  gender: 'L' | 'P';
  birth_date: string;
  passport_number_encrypted?: string | null;
  passport_expiry?: string | null;
  ktp_file_url?: string | null;
  passport_file_url?: string | null;
  photo_file_url?: string | null;
  created_at?: string;
  registrations?:
    SupabaseRegistrationRelation | SupabaseRegistrationRelation[] | null;
}

function safeDecrypt(encryptedText: string | null | undefined): string {
  if (!encryptedText) return '';
  try {
    return decryptData(encryptedText);
  } catch {
    return encryptedText;
  }
}

function transformJamaahRawRow(item: SupabaseJamaahRawRow): JamaahDetailItem {
  const regRelation = Array.isArray(item.registrations)
    ? item.registrations[0]
    : item.registrations;

  let regFormatted: JamaahDetailItem['registrations'] = null;

  if (regRelation) {
    const schedRelation = Array.isArray(regRelation.schedules)
      ? regRelation.schedules[0]
      : regRelation.schedules;

    let schedFormatted: NonNullable<
      JamaahDetailItem['registrations']
    >['schedules'] = null;

    if (schedRelation) {
      const pkgRelation = Array.isArray(schedRelation.packages)
        ? schedRelation.packages[0]
        : schedRelation.packages;

      schedFormatted = {
        departure_date: schedRelation.departure_date,
        packages: pkgRelation ? { title: pkgRelation.title } : null,
      };
    }

    regFormatted = {
      registration_number: regRelation.registration_number,
      status: regRelation.status,
      schedules: schedFormatted,
    };
  }

  return {
    id: item.id,
    registration_id: item.registration_id,
    full_name: item.full_name,
    gender: item.gender,
    birth_date: item.birth_date,
    nik: safeDecrypt(item.nik_encrypted),
    phone: safeDecrypt(item.phone_encrypted),
    email: safeDecrypt(item.email_encrypted) || undefined,
    passport_number: safeDecrypt(item.passport_number_encrypted) || undefined,
    passport_expiry: item.passport_expiry || undefined,
    nik_encrypted: safeDecrypt(item.nik_encrypted),
    phone_encrypted: safeDecrypt(item.phone_encrypted),
    passport_number_encrypted: safeDecrypt(item.passport_number_encrypted),
    ktp_file_url: item.ktp_file_url,
    passport_file_url: item.passport_file_url,
    photo_file_url: item.photo_file_url,
    created_at: item.created_at,
    registrations: regFormatted,
  };
}

export async function getJamaahListAction(): Promise<JamaahDetailItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jamaah')
    .select(
      `
      id,
      registration_id,
      full_name,
      nik_encrypted,
      phone_encrypted,
      email_encrypted,
      gender,
      birth_date,
      passport_number_encrypted,
      passport_expiry,
      ktp_file_url,
      passport_file_url,
      photo_file_url,
      created_at,
      registrations (
        registration_number,
        status,
        schedules (
          departure_date,
          packages (
            title
          )
        )
      )
    `
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching jamaah list:', error.message);
    throw new Error(`Gagal mengambil data jamaah: ${error.message}`);
  }

  const rawList = (data as unknown as SupabaseJamaahRawRow[]) || [];
  const transformed = rawList.map(transformJamaahRawRow);

  return JSON.parse(JSON.stringify(transformed));
}

export async function getJamaahByIdAction(
  id: string
): Promise<JamaahDetailItem | null> {
  if (!id) return null;
  const list = await getJamaahListAction();
  return list.find((j) => j.id === id) || null;
}

export async function updateJamaahAction(rawValues: JamaahFormValues) {
  const validationResult = jamaahSchema.safeParse(rawValues);
  if (!validationResult.success) {
    return {
      success: false,
      message: `Validasi gagal: ${validationResult.error.issues[0].message}`,
    };
  }

  const values = validationResult.data;
  if (!values.id) return { success: false, message: 'ID Jamaah tidak valid.' };

  const supabase = await createClient();

  const nikEncrypted = encryptData(values.nik);
  const nikHash = generateHash(values.nik);
  const phoneEncrypted = encryptData(values.phone);

  const passportEncrypted = values.passport_number
    ? encryptData(values.passport_number)
    : null;
  const passportHash = values.passport_number
    ? generateHash(values.passport_number)
    : null;

  const { error } = await supabase
    .from('jamaah')
    .update({
      full_name: values.full_name,
      gender: values.gender,
      nik_encrypted: nikEncrypted,
      nik_hash: nikHash,
      phone_encrypted: phoneEncrypted,
      email_encrypted: values.email ? encryptData(values.email) : null,
      birth_date: values.birth_date,
      passport_number_encrypted: passportEncrypted,
      passport_hash: passportHash,
      passport_expiry: values.passport_expiry || null,
      address: values.address || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', values.id);

  if (error) {
    console.error('Error updating jamaah:', error.message);
    return {
      success: false,
      message: `Gagal memperbarui jamaah: ${error.message}`,
    };
  }

  // 🔑 REVALIDATE KEDUA RUTE AGAR CACHE NEXT.JS TER-RESET KESELURUHAN
  revalidatePath('/admin/jamaah');
  revalidatePath(`/admin/jamaah/${values.id}/dokumen`);

  return { success: true, message: 'Data jamaah berhasil diperbarui.' };
}

export async function deleteJamaahAction(id: string) {
  if (!id) return { success: false, message: 'ID Jamaah tidak valid.' };

  const supabase = await createClient();

  const { error } = await supabase
    .from('jamaah')
    .update({
      updated_at: new Date().toISOString(),
      deleted_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    console.error('Error Supabase Delete:', error.message);
    return { success: false, message: `Gagal menghapus: ${error.message}` };
  }

  revalidatePath('/admin/jamaah');
  return { success: true, message: 'Data jamaah berhasil dihapus.' };
}
