'use client';

import { uploadArticleCoverAction } from '@/lib/actions/article.actions';
import { articleSchema, type ArticleFormValues } from '@/schemas';
import { AlertCircle, ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import RichTextEditor from './RichTextEditor';

export interface ArticleItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image_url?: string | null;
  is_published: boolean;
  author_name: string;
  published_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

interface ArticleFormModalProps {
  isOpen: boolean;
  initialData?: ArticleItem | null;
  onClose: () => void;
  onSubmit: (
    values: ArticleFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

type FieldErrors = Record<string, string>;

export default function ArticleFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}: ArticleFormModalProps) {
  const [formData, setFormData] = useState<ArticleFormValues>(() => ({
    id: initialData?.id ? String(initialData.id) : undefined,
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    category: initialData?.category || 'Panduan Umroh',
    excerpt: initialData?.excerpt || '',
    content: initialData?.content || '',
    cover_image_url: initialData?.cover_image_url || '',
    is_published: initialData?.is_published ?? true,
    author_name: initialData?.author_name || 'Admin Travel',
  }));

  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Upload Cover Gambar dengan Validasi Ukuran File
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_FILE_SIZE_MB = 5;
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        cover_image_url: `Ukuran file (${(file.size / (1024 * 1024)).toFixed(1)} MB) melebihi batas maksimal ${MAX_FILE_SIZE_MB} MB.`,
      }));
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.cover_image_url;
      return next;
    });

    try {
      const bodyData = new FormData();
      bodyData.append('file', file);

      const res = await uploadArticleCoverAction(bodyData);

      if (res.success && res.url) {
        setFormData((prev: ArticleFormValues) => ({
          ...prev,
          cover_image_url: res.url,
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          cover_image_url: res.message || 'Gagal mengunggah gambar.',
        }));
      }
    } catch {
      setErrors((prev) => ({
        ...prev,
        cover_image_url: 'Terjadi kesalahan saat mengunggah gambar.',
      }));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setErrors({});

    // 🎯 1. Validasi Zod Client-Side
    const generatedSlug = formData.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const plainTextContent = formData.content.replace(/<[^>]+>/g, '').trim();
    const autoExcerpt =
      plainTextContent.length > 150
        ? plainTextContent.substring(0, 150) + '...'
        : plainTextContent;

    const payloadToValidate = {
      ...formData,
      slug: formData.slug || generatedSlug,
      excerpt: formData.excerpt || autoExcerpt,
    };

    const validationResult = articleSchema.safeParse(payloadToValidate);

    if (!validationResult.success) {
      const formattedErrors: FieldErrors = {};
      validationResult.error.issues.forEach((issue) => {
        const fieldName = String(issue.path[0]);
        if (!formattedErrors[fieldName]) {
          formattedErrors[fieldName] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return;
    }

    // 🎯 2. Eksekusi Submit jika validasi lulus
    setIsSubmitting(true);
    try {
      const res = await onSubmit(validationResult.data);
      if (!res.success) {
        setGeneralError(res.message || 'Gagal menyimpan artikel.');
      }
    } catch (err: unknown) {
      setGeneralError((err as Error).message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {formData.id ? 'Edit Artikel' : 'Tulis Artikel Baru'}
            </h2>
            <p className="text-xs text-slate-500">
              Tulis konten edukasi travel umroh untuk jamaah.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* General Error Banner */}
        {generalError && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span>{generalError}</span>
          </div>
        )}

        {/* Form Tanpa Attributes noValidate & required Browser Standard */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Judul Artikel
              </label>
              <input
                type="text"
                placeholder="Contoh: 7 Syarat & Dokumen Wajib Pendaftaran Umroh 2026"
                value={formData.title}
                onChange={(e) => {
                  setFormData((prev: ArticleFormValues) => ({
                    ...prev,
                    title: e.target.value,
                  }));
                  if (errors.title)
                    setErrors((prev) => ({ ...prev, title: '' }));
                }}
                className={`w-full px-3.5 py-2 border rounded-xl text-xs font-bold text-slate-900 focus:outline-none transition-colors ${
                  errors.title
                    ? 'border-red-400 bg-red-50/20'
                    : 'border-slate-200 focus:border-amber-500 bg-white'
                }`}
              />
              {errors.title && (
                <p className="text-[10px] text-red-500 font-semibold">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Kategori
              </label>
              <select
                value={formData.category}
                onChange={(e) => {
                  setFormData((prev: ArticleFormValues) => ({
                    ...prev,
                    category: e.target.value,
                  }));
                  if (errors.category)
                    setErrors((prev) => ({ ...prev, category: '' }));
                }}
                className={`w-full px-3.5 py-2 border rounded-xl text-xs font-medium text-slate-900 focus:outline-none transition-colors ${
                  errors.category
                    ? 'border-red-400 bg-red-50/20'
                    : 'border-slate-200 focus:border-amber-500 bg-white'
                }`}
              >
                <option value="Panduan Umroh">Panduan Umroh</option>
                <option value="Tips & Trik">Tips & Trik</option>
                <option value="Destinasi & Ziarah">Destinasi & Ziarah</option>
                <option value="Berita & Pengumuman">Berita & Pengumuman</option>
              </select>
              {errors.category && (
                <p className="text-[10px] text-red-500 font-semibold">
                  {errors.category}
                </p>
              )}
            </div>
          </div>

          {/* Custom Dropzone Area dengan Error Handling */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              Gambar Cover
            </label>

            {formData.cover_image_url ? (
              <div className="relative group w-full h-40 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.cover_image_url}
                  alt="Cover Preview"
                  className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-60"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-slate-950/40 backdrop-blur-xs">
                  <label className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all">
                    <Upload className="h-3.5 w-3.5 text-amber-500" /> Ganti
                    Gambar
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev: ArticleFormValues) => ({
                        ...prev,
                        cover_image_url: '',
                      }))
                    }
                    className="px-3 py-2 bg-red-500/90 hover:bg-red-600 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-md cursor-pointer transition-all"
                  >
                    <X className="h-3.5 w-3.5" /> Hapus
                  </button>
                </div>
              </div>
            ) : (
              <label
                className={`relative border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  errors.cover_image_url
                    ? 'border-red-300 bg-red-50/20'
                    : isUploading
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/80 hover:border-amber-400'
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />

                {isUploading ? (
                  <div className="flex flex-col items-center py-2 space-y-2">
                    <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
                    <p className="text-xs font-bold text-slate-700">
                      Mengunggah gambar ke server...
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-1.5">
                    <div className="p-3 bg-amber-100/60 text-amber-600 rounded-2xl shadow-xs">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Klik untuk mengunggah gambar cover
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                        Format: PNG, JPG, WEBP (Maks. 5MB)
                      </p>
                    </div>
                  </div>
                )}
              </label>
            )}
            {errors.cover_image_url && (
              <p className="text-[10px] text-red-500 font-semibold">
                {errors.cover_image_url}
              </p>
            )}
          </div>

          {/* Tiptap Editor dengan Error Message Kustom */}
          <RichTextEditor
            value={formData.content}
            error={errors.content}
            onChange={(newContent) => {
              setFormData((prev: ArticleFormValues) => ({
                ...prev,
                content: newContent,
              }));
              if (errors.content)
                setErrors((prev) => ({ ...prev, content: '' }));
            }}
          />

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="is_published"
              checked={formData.is_published}
              onChange={(e) =>
                setFormData((prev: ArticleFormValues) => ({
                  ...prev,
                  is_published: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
            />
            <label
              htmlFor="is_published"
              className="text-xs font-bold text-slate-800 cursor-pointer"
            >
              Publikasikan Artikel Ini (Tampilkan ke Publik)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Artikel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
