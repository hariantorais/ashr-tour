import { createClient } from '@/lib/supabase/client';

export async function uploadJamaahDocument(
  file: File,
  folderPath: 'ktp' | 'passport'
): Promise<{ success: boolean; filePath?: string; error?: string }> {
  try {
    const supabase = createClient();

    // Validasi Ukuran File (Max 3MB)
    if (file.size > 3 * 1024 * 1024) {
      return {
        success: false,
        error: 'Ukuran file melebihi batas maksimal 3MB',
      };
    }

    // Penamaan file unik agar tidak timpa
    const fileExt = file.name.split('.').pop();
    const fileName = `${folderPath}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `${folderPath}/${fileName}`;

    // Upload ke Private Bucket 'jamaah-documents'
    const { data, error } = await supabase.storage
      .from('jamaah-documents')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Supabase Storage Upload Error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, filePath: data.path };
  } catch (err) {
    console.error('Upload Error:', err);
    return { success: false, error: 'Gagal mengunggah file ke server storage' };
  }
}
