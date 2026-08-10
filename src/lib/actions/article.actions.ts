'use server';

import { createClient } from '@/lib/supabase/server';
import { articleSchema, type ArticleFormValues } from '@/schemas';

export interface ArticleInsertPayload {
  id?: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image_url?: string | null;
  is_published: boolean;
  author_name: string;
  published_at?: string | null;
  updated_at?: string;
}

// 📤 Helper Upload Gambar ke Supabase Storage
export async function uploadArticleCoverAction(formData: FormData) {
  const file = formData.get('file') as File;
  if (!file) return { success: false, message: 'File tidak ditemukan.' };

  const supabase = await createClient();
  const ext = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
  const filePath = `covers/${fileName}`;

  const { error } = await supabase.storage
    .from('article-covers')
    .upload(filePath, file);

  if (error) {
    return { success: false, message: `Gagal upload gambar: ${error.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from('article-covers')
    .getPublicUrl(filePath);

  return { success: true, url: publicUrlData.publicUrl };
}

export async function getArticlesAction() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('articles')
    .select(
      'id, title, slug, category, excerpt, content, cover_image_url, is_published, author_name, published_at, created_at, updated_at'
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching articles:', error.message);
    throw new Error(`Gagal mengambil data artikel: ${error.message}`);
  }

  return JSON.parse(JSON.stringify(data || []));
}

// Helper Ekstrak Plain Text dari HTML Konten
function extractExcerptFromHtml(htmlContent: string, maxLength = 150): string {
  const plainText = htmlContent.replace(/<[^>]+>/g, '').trim();
  if (plainText.length <= maxLength) return plainText;
  return plainText.substring(0, maxLength) + '...';
}

export async function upsertArticleAction(input: ArticleFormValues) {
  // Buat Slug & Excerpt otomatis di latar belakang
  const generatedSlug = input.title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const autoExcerpt =
    input.excerpt && input.excerpt.trim() !== ''
      ? input.excerpt
      : extractExcerptFromHtml(input.content);

  const payloadToValidate = {
    ...input,
    slug: input.slug || generatedSlug,
    excerpt: autoExcerpt,
  };

  const parsed = articleSchema.safeParse(payloadToValidate);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: `Validasi gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return {
      success: false,
      message: 'Sesi login tidak terverifikasi. Silakan login ulang.',
    };
  }

  const {
    id,
    title,
    slug,
    category,
    excerpt,
    content,
    cover_image_url,
    is_published,
    author_name,
  } = parsed.data;

  // Cek duplikasi slug
  let slugQuery = supabase
    .from('articles')
    .select('id')
    .eq('slug', slug)
    .is('deleted_at', null);

  if (id) {
    slugQuery = slugQuery.neq('id', id);
  }

  const { data: existingSlug } = await slugQuery;
  if (existingSlug && existingSlug.length > 0) {
    return {
      success: false,
      message: 'Judul artikel ini sudah pernah dibuat.',
    };
  }

  const payload: ArticleInsertPayload = {
    ...(id ? { id } : {}),
    title,
    slug,
    category,
    excerpt,
    content,
    cover_image_url: cover_image_url || null,
    is_published,
    author_name: author_name || 'Admin Travel',
    published_at: is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('articles')
    .upsert(payload)
    .select()
    .single();

  if (error) {
    return {
      success: false,
      message: `Database Rejected: ${error.message} (${error.code})`,
    };
  }

  return {
    success: true,
    message: 'Artikel berhasil disimpan.',
    data: JSON.parse(JSON.stringify(data)),
  };
}

export async function deleteArticleAction(id: string) {
  if (!id) return { success: false, message: 'ID Artikel tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('articles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal menghapus artikel: ${error.message}`,
    };
  }

  return { success: true, message: 'Artikel berhasil dihapus.' };
}
