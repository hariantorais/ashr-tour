'use server';

import { createAdminClient } from '@/lib/supabase/admin';

export async function uploadEbrochureAction(formData: FormData) {
  const file = formData.get('file') as File;
  if (!file || file.size === 0) {
    return { success: false, message: 'Berkas tidak ditemukan.' };
  }

  const adminSupabase = createAdminClient();
  const fileExt = file.name.split('.').pop();
  const fileName = `brochure-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}.${fileExt}`;
  const filePath = `packages/${fileName}`;

  const { error } = await adminSupabase.storage
    .from('ebrochures')
    .upload(filePath, file, {
      contentType: file.type,
      upsert: true,
    });

  if (error) {
    return { success: false, message: `Gagal upload: ${error.message}` };
  }

  const { data: urlData } = adminSupabase.storage
    .from('ebrochures')
    .getPublicUrl(filePath);

  return { success: true, publicUrl: urlData.publicUrl };
}
