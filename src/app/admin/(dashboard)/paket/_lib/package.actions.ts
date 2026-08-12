'use server';

import {
  packageSchema,
  type PackageFormValues,
} from '@/app/admin/(dashboard)/paket/_lib/package.schema';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  type Tables,
  type TablesInsert,
  type TablesUpdate,
} from '@/types/database.types';

export type PackageItem = Pick<
  Tables<'packages'>,
  | 'id'
  | 'title'
  | 'slug'
  | 'category'
  | 'duration_days'
  | 'base_price'
  | 'description'
  | 'created_at'
  | 'updated_at'
>;

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function getPackagesAction(): Promise<PackageItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('packages')
    .select(
      'id, title, slug, category, duration_days, base_price, description, created_at, updated_at'
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching packages:', error.message);
    throw new Error(`Gagal mengambil data paket: ${error.message}`);
  }

  return JSON.parse(JSON.stringify(data || [])) as PackageItem[];
}

export async function upsertPackageAction(input: PackageFormValues) {
  const parsed = packageSchema.safeParse(input);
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
  const { id, title, category, duration_days, base_price, description } =
    parsed.data;

  // Slug otomatis berdasarkan Title + Random Hash jika Insert baru
  const autoSlug = generateSlug(title);

  if (id) {
    // === UPDATE ===
    const updatePayload: TablesUpdate<'packages'> = {
      title,
      slug: autoSlug,
      category,
      duration_days: Number(duration_days),
      base_price: Number(base_price),
      description: description?.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await adminSupabase
      .from('packages')
      .update(updatePayload)
      .eq('id', id)
      .select(
        'id, title, slug, category, duration_days, base_price, description, created_at, updated_at'
      )
      .single();

    if (error) {
      return { success: false, message: `Gagal memperbarui: ${error.message}` };
    }

    return {
      success: true,
      message: 'Paket berhasil diperbarui.',
      data: JSON.parse(JSON.stringify(data)) as PackageItem,
    };
  } else {
    // === INSERT ===
    const insertPayload: TablesInsert<'packages'> = {
      title,
      slug: `${autoSlug}-${Math.floor(1000 + Math.random() * 9000)}`,
      category,
      duration_days: Number(duration_days),
      base_price: Number(base_price),
      description: description?.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await adminSupabase
      .from('packages')
      .insert(insertPayload)
      .select(
        'id, title, slug, category, duration_days, base_price, description, created_at, updated_at'
      )
      .single();

    if (error) {
      return { success: false, message: `Gagal menambahkan: ${error.message}` };
    }

    return {
      success: true,
      message: 'Paket berhasil dibuat.',
      data: JSON.parse(JSON.stringify(data)) as PackageItem,
    };
  }
}

export async function deletePackageAction(id: string) {
  if (!id) return { success: false, message: 'ID Paket tidak valid.' };

  const adminSupabase = createAdminClient();

  // 1. Cek apakah paket masih terikat dengan Jadwal Keberangkatan (schedules)
  const { count: scheduleCount, error: scheduleErr } = await adminSupabase
    .from('schedules')
    .select('id', { count: 'exact', head: true })
    .eq('package_id', id)
    .is('deleted_at', null);

  if (scheduleErr) {
    return {
      success: false,
      message: `Gagal mengecek relasi jadwal: ${scheduleErr.message}`,
    };
  }

  if (scheduleCount && scheduleCount > 0) {
    return {
      success: false,
      message: `Paket tidak dapat dihapus karena masih digunakan oleh ${scheduleCount} Jadwal Keberangkatan. Hapus atau pindahkan jadwal terlebih dahulu.`,
    };
  }

  // 2. Eksekusi Soft Delete jika tidak ada relasi yang terikat
  const { error } = await adminSupabase
    .from('packages')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal menghapus paket: ${error.message}`,
    };
  }

  return { success: true, message: 'Paket berhasil dihapus.' };
}
