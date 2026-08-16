'use server';

import { MONTH_NAMES } from '@/lib/constants/date.constants';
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
  schedule_id?: string | null;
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
    schedule_id?: string | null;
    status?: string;
    schedules?: {
      id?: string;
      departure_date?: string;
      packages?: {
        title: string;
      } | null;
    } | null;
  } | null;
}

export interface PaginatedJamaahResponse {
  data: JamaahDetailItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface SupabasePackageRelation {
  title: string;
}

interface SupabaseScheduleRelation {
  id?: string;
  departure_date?: string;
  packages?: SupabasePackageRelation | SupabasePackageRelation[] | null;
}

interface SupabaseRegistrationRelation {
  registration_number: string;
  schedule_id?: string | null;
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
  let extractedScheduleId: string | null = null;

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

      extractedScheduleId = schedRelation.id || regRelation.schedule_id || null;

      schedFormatted = {
        id: schedRelation.id,
        departure_date: schedRelation.departure_date,
        packages: pkgRelation ? { title: pkgRelation.title } : null,
      };
    } else if (regRelation.schedule_id) {
      extractedScheduleId = regRelation.schedule_id;
    }

    regFormatted = {
      registration_number: regRelation.registration_number,
      schedule_id: extractedScheduleId,
      status: regRelation.status,
      schedules: schedFormatted,
    };
  }

  return {
    id: item.id,
    registration_id: item.registration_id,
    schedule_id: extractedScheduleId,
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

/**
 * Mengambil daftar jamaah murni (untuk Modal Assign Group).
 */
export async function getJamaahListAction(
  scheduleId?: string
): Promise<JamaahDetailItem[]> {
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
        schedule_id,
        status,
        schedules (
          id,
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
  let transformed = rawList.map(transformJamaahRawRow);

  if (scheduleId) {
    transformed = transformed.filter((j) => j.schedule_id === scheduleId);
  }

  return JSON.parse(JSON.stringify(transformed));
}

/**
 * Server Action utama dengan Filter Kompleks (Tahun, Bulan, Paket) & Server-Side Pagination.
 */
export async function getJamaahPaginatedAction({
  page = 1,
  limit = 10,
  search = '',
  year = 'all',
  month = 'all',
  scheduleId = 'all',
  gender = 'all',
  documentStatus = 'all',
}: {
  page?: number;
  limit?: number;
  search?: string;
  year?: string;
  month?: string;
  scheduleId?: string;
  gender?: string;
  documentStatus?: string;
}): Promise<PaginatedJamaahResponse> {
  const supabase = await createClient();

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // 1. Inisialisasi Query dasar (TANPA .returns() di awal)
  let query = supabase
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
      registrations!inner (
        registration_number,
        schedule_id,
        status,
        schedules!inner (
          id,
          departure_date,
          packages (
            title
          )
        )
      )
    `,
      { count: 'exact' }
    )
    .is('deleted_at', null); // 🔑 .is() berjalan normal di sini!

  // 2. Filter Search Nama Jamaah
  if (search.trim()) {
    query = query.ilike('full_name', `%${search.trim()}%`);
  }

  // 3. Filter Gender
  if (gender && gender !== 'all') {
    query = query.eq('gender', gender);
  }

  // 4. Filter Kelengkapan Dokumen
  if (documentStatus === 'complete') {
    query = query
      .neq('ktp_file_url', null)
      .neq('passport_file_url', null)
      .neq('photo_file_url', null);
  } else if (documentStatus === 'incomplete') {
    query = query.or(
      'ktp_file_url.is.null,passport_file_url.is.null,photo_file_url.is.null'
    );
  }

  // 5. Filter Schedule ID / Paket
  if (scheduleId && scheduleId !== 'all') {
    query = query.eq('registrations.schedule_id', scheduleId);
  }

  // 6. Filter Tanggal (Tahun & Bulan)
  if (year !== 'all') {
    const targetYear = parseInt(year, 10);

    if (month !== 'all') {
      const monthIndex = MONTH_NAMES.findIndex(
        (m: string) => m.toLowerCase() === month.toLowerCase()
      );

      if (monthIndex !== -1) {
        const startDate = new Date(Date.UTC(targetYear, monthIndex, 1))
          .toISOString()
          .split('T')[0];
        const endDate = new Date(Date.UTC(targetYear, monthIndex + 1, 0))
          .toISOString()
          .split('T')[0];

        query = query
          .gte('registrations.schedules.departure_date', startDate)
          .lte('registrations.schedules.departure_date', endDate);
      }
    } else {
      const startDate = `${targetYear}-01-01`;
      const endDate = `${targetYear}-12-31`;

      query = query
        .gte('registrations.schedules.departure_date', startDate)
        .lte('registrations.schedules.departure_date', endDate);
    }
  }

  // 7. 🔑 Panggil .returns<T>() di akhir bersamaan dengan .order() dan .range()
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, to)
    .returns<SupabaseJamaahRawRow[]>();

  if (error) {
    console.error('Error fetching paginated jamaah:', error.message);
    return {
      data: [],
      meta: { total: 0, page, limit, totalPages: 0 },
    };
  }

  const rawList: SupabaseJamaahRawRow[] = data || [];
  const transformed: JamaahDetailItem[] = rawList.map(transformJamaahRawRow);
  const total: number = count || 0;

  return {
    data: JSON.parse(JSON.stringify(transformed)) as JamaahDetailItem[],
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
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
