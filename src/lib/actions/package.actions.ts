'use server';

import { createClient } from '@/lib/supabase/server';
import {
  packageSchema,
  type PackageFormValues,
} from '@/schemas/package.schema';

export async function getPackagesAction() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('packages')
    .select(
      'id, title, slug, category, duration_days, base_price, description, ebrochure_url, created_at, updated_at'
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching packages:', error.message);
    throw new Error(`Gagal mengambil data paket: ${error.message}`);
  }

  return JSON.parse(JSON.stringify(data || []));
}

export async function upsertPackageAction(input: PackageFormValues) {
  // 1. Validasi Zod
  const parsed = packageSchema.safeParse(input);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    console.error('Zod Validation Failed:', formattedErrors);
    return {
      success: false,
      message: `Validasi form gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const supabase = await createClient();

  // 2. Verifikasi Sesi Pengguna Aktif
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    console.error('Auth User Error:', authError?.message);
    return {
      success: false,
      message: 'Sesi login tidak terverifikasi. Silakan login ulang.',
    };
  }

  // 3. Sanitasi Payload
  const payload: Record<string, unknown> = {
    title: parsed.data.title,
    slug: parsed.data.slug,
    category: parsed.data.category,
    duration_days: Number(parsed.data.duration_days),
    base_price: Number(parsed.data.base_price),
    description: parsed.data.description?.trim() || null,
    ebrochure_url: parsed.data.ebrochure_url?.trim() || null,
    updated_at: new Date().toISOString(),
  };

  if (parsed.data.id) {
    payload.id = parsed.data.id;
  }

  // 4. Eksekusi Upsert dengan `.single()`
  const { data, error } = await supabase
    .from('packages')
    .upsert(payload)
    .select(
      'id, title, slug, category, duration_days, base_price, description, ebrochure_url, created_at, updated_at'
    )
    .single(); // 👈 Pastikan mengembalikan 1 objek tunggal (bukan array)

  if (error) {
    console.error('Supabase Error Detail:', error);
    return {
      success: false,
      message: `Database Rejected: ${error.message} (${error.details || error.code})`,
    };
  }

  // NOTE: Hapus revalidatePath('/admin/paket') di sini agar tidak memicu global refetch di Client Side.

  return {
    success: true,
    message: 'Paket Umroh berhasil disimpan.',
    data: JSON.parse(JSON.stringify(data)), // 👈 Kirim objek data tunggal ke Client
  };
}

export async function deletePackageAction(id: string) {
  if (!id) return { success: false, message: 'ID Paket tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('packages')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return { success: false, message: `Gagal menghapus: ${error.message}` };
  }

  return { success: true, message: 'Paket berhasil dihapus.' };
}
