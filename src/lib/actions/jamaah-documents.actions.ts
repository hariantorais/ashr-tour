'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface UploadDocumentResult {
  success: boolean;
  message: string;
  fileUrl?: string;
}

export type DocumentType = 'ktp' | 'passport' | 'photo';

/**
 * Helper ekstraksi path file di Storage dari URL Supabase
 */
function extractStoragePath(
  publicUrl: string | null | undefined
): string | null {
  if (!publicUrl) return null;
  try {
    // Buang query param seperti ?t=1234567
    const cleanUrl = publicUrl.split('?')[0];
    const urlObj = new URL(cleanUrl);

    // Ambil path setelah /jamaah-documents/
    const pathSegments = urlObj.pathname.split('/jamaah-documents/');
    if (pathSegments.length > 1) {
      return decodeURIComponent(pathSegments[1]);
    }
  } catch (e) {
    console.error('Error parsing storage path:', e);
  }
  return null;
}

/**
 * Upload file dokumen ke Supabase Storage (Auto-replace & Auto-delete file lama)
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

  // 1. Ambil data URL lama untuk mengecek & menghapus file di Storage
  const { data: currentJamaah } = await supabase
    .from('jamaah')
    .select('ktp_file_url, passport_file_url, photo_file_url')
    .eq('id', jamaahId)
    .single();

  let oldUrl: string | null = null;
  if (currentJamaah) {
    if (docType === 'ktp') oldUrl = currentJamaah.ktp_file_url;
    if (docType === 'passport') oldUrl = currentJamaah.passport_file_url;
    if (docType === 'photo') oldUrl = currentJamaah.photo_file_url;
  }

  // 2. Hapus file lama jika ada
  const oldStoragePath = extractStoragePath(oldUrl);
  if (oldStoragePath) {
    await supabase.storage.from('jamaah-documents').remove([oldStoragePath]);
  }

  // 3. Simpan file baru dengan nama terstruktur: jamaahId/docType_jamaahId.ext
  const fileExt = file.name.split('.').pop() || 'png';
  const fileName = `${jamaahId}/${docType}_${jamaahId}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('jamaah-documents')
    .upload(fileName, file, {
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

  // 4. Ambil URL Publik
  const { data: publicUrlData } = supabase.storage
    .from('jamaah-documents')
    .getPublicUrl(fileName);

  const fileUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;

  // 5. Simpan URL di Database
  const updatePayload: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };

  if (docType === 'ktp') updatePayload.ktp_file_url = fileUrl;
  if (docType === 'passport') updatePayload.passport_file_url = fileUrl;
  if (docType === 'photo') updatePayload.photo_file_url = fileUrl;

  const { error: dbError } = await supabase
    .from('jamaah')
    .update(updatePayload)
    .eq('id', jamaahId);

  if (dbError) {
    return {
      success: false,
      message: `Gagal menyimpan data URL dokumen: ${dbError.message}`,
    };
  }

  revalidatePath(`/admin/jamaah/${jamaahId}/dokumen`);
  revalidatePath('/admin/jamaah');

  return {
    success: true,
    message: `Dokumen ${docType.toUpperCase()} berhasil diperbarui.`,
    fileUrl,
  };
}

/**
 * Hapus dokumen dari Supabase Storage & kosongkan URL di DB
 */
export async function deleteJamaahDocumentAction(
  jamaahId: string,
  docType: DocumentType
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  // 1. Ambil data URL dokumen dari DB
  const { data: jamaahData } = await supabase
    .from('jamaah')
    .select('ktp_file_url, passport_file_url, photo_file_url')
    .eq('id', jamaahId)
    .single();

  let targetUrl: string | null = null;
  if (jamaahData) {
    if (docType === 'ktp') targetUrl = jamaahData.ktp_file_url;
    if (docType === 'passport') targetUrl = jamaahData.passport_file_url;
    if (docType === 'photo') targetUrl = jamaahData.photo_file_url;
  }

  // 2. Ekstrak path file & hapus dari Storage
  const storagePath = extractStoragePath(targetUrl);

  if (storagePath) {
    const { data: removeData, error: storageDeleteError } =
      await supabase.storage.from('jamaah-documents').remove([storagePath]);

    if (storageDeleteError) {
      console.error('Error Storage Remove:', storageDeleteError.message);
    } else {
      console.log('File terhapus dari Storage:', removeData);
    }
  }

  // 3. Kosongkan URL di database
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
