'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface UploadDocumentResult {
  success: boolean;
  message: string;
  filePath?: string;
}

export type DocumentType = 'ktp' | 'passport' | 'photo';

/**
 * Upload file dokumen ke Supabase Private Storage
 */
export async function uploadJamaahDocumentAction(
  jamaahId: string,
  docType: DocumentType,
  formData: FormData
): Promise<UploadDocumentResult> {
  if (!jamaahId) {
    return { success: false, message: 'Jamaah ID tidak valid.' };
  }

  const file = formData.get('file') as File | null;
  if (!file) {
    return { success: false, message: 'Tidak ada file yang diunggah.' };
  }

  if (file.size > 5 * 1024 * 1024) {
    return {
      success: false,
      message: 'Ukuran file melebihi batas maksimum 5MB.',
    };
  }

  const supabase = await createClient();

  // 1. Ambil data path lama
  const { data: currentJamaah } = await supabase
    .from('jamaah')
    .select('ktp_file_url, passport_file_url, photo_file_url')
    .eq('id', jamaahId)
    .single();

  let oldPath: string | null = null;
  if (currentJamaah) {
    if (docType === 'ktp') oldPath = currentJamaah.ktp_file_url;
    if (docType === 'passport') oldPath = currentJamaah.passport_file_url;
    if (docType === 'photo') oldPath = currentJamaah.photo_file_url;
  }

  // 2. Hapus file lama di Storage jika ada
  if (oldPath) {
    // Ekstrak path murni jika data lama terlanjur menyimpan full URL
    const cleanPath = oldPath.includes('jamaah-documents/')
      ? oldPath.split('jamaah-documents/')[1].split('?')[0]
      : oldPath;
    await supabase.storage.from('jamaah-documents').remove([cleanPath]);
  }

  // 3. Simpan file baru di Private Bucket
  const fileExt = file.name.split('.').pop() || 'png';
  const filePath = `${jamaahId}/${docType}_${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('jamaah-documents')
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    console.error('Error storage upload:', uploadError.message);
    return {
      success: false,
      message: `Gagal mengunggah file: ${uploadError.message}`,
    };
  }

  // 4. Simpan Relative Storage Path ke Database (Bukan Public URL)
  const updatePayload: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };

  if (docType === 'ktp') updatePayload.ktp_file_url = filePath;
  if (docType === 'passport') updatePayload.passport_file_url = filePath;
  if (docType === 'photo') updatePayload.photo_file_url = filePath;

  const { error: dbError } = await supabase
    .from('jamaah')
    .update(updatePayload)
    .eq('id', jamaahId);

  if (dbError) {
    return {
      success: false,
      message: `Gagal menyimpan path dokumen: ${dbError.message}`,
    };
  }

  revalidatePath(`/admin/jamaah/${jamaahId}/dokumen`);
  revalidatePath('/admin/jamaah');

  return {
    success: true,
    message: `Dokumen ${docType.toUpperCase()} berhasil diperbarui.`,
    filePath,
  };
}

/**
 * Hapus dokumen dari Supabase Storage & kosongkan kolom di DB
 */
export async function deleteJamaahDocumentAction(
  jamaahId: string,
  docType: DocumentType
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  const { data: jamaahData } = await supabase
    .from('jamaah')
    .select('ktp_file_url, passport_file_url, photo_file_url')
    .eq('id', jamaahId)
    .single();

  let targetPath: string | null = null;
  if (jamaahData) {
    if (docType === 'ktp') targetPath = jamaahData.ktp_file_url;
    if (docType === 'passport') targetPath = jamaahData.passport_file_url;
    if (docType === 'photo') targetPath = jamaahData.photo_file_url;
  }

  if (targetPath) {
    const cleanPath = targetPath.includes('jamaah-documents/')
      ? targetPath.split('jamaah-documents/')[1].split('?')[0]
      : targetPath;

    await supabase.storage.from('jamaah-documents').remove([cleanPath]);
  }

  const updatePayload: Record<string, null | string> = {
    updated_at: new Date().toISOString(),
  };

  if (docType === 'ktp') updatePayload.ktp_file_url = null;
  if (docType === 'passport') updatePayload.passport_file_url = null;
  if (docType === 'photo') updatePayload.photo_file_url = null;

  const { error: dbError } = await supabase
    .from('jamaah')
    .update(updatePayload)
    .eq('id', jamaahId);

  if (dbError) {
    return {
      success: false,
      message: `Gagal mengosongkan data di database: ${dbError.message}`,
    };
  }

  revalidatePath(`/admin/jamaah/${jamaahId}/dokumen`);
  revalidatePath('/admin/jamaah');

  return {
    success: true,
    message: `Dokumen ${docType.toUpperCase()} berhasil dihapus.`,
  };
}
// Tambahkan di jamaah-documents.actions.ts
export async function getDocumentSignedUrlAction(
  filePath: string | null | undefined
): Promise<string | null> {
  if (!filePath) return null;

  // Bersihkan path jika data lama terlanjur berisi full URL
  const cleanPath = filePath.includes('jamaah-documents/')
    ? filePath.split('jamaah-documents/')[1].split('?')[0]
    : filePath;

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from('jamaah-documents')
    .createSignedUrl(cleanPath, 3600); // Masa berlaku 1 Jam

  if (error) {
    console.error('Error Signed URL:', error.message);
    return null;
  }

  return data.signedUrl;
}
