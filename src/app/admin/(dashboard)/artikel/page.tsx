'use client';

import ArticleFormModal, {
  ArticleItem,
} from '@/app/admin/(dashboard)/artikel/_components/ArticleFormModal';
import ArticleTable from '@/app/admin/(dashboard)/artikel/_components/ArticleTable';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import {
  deleteArticleAction,
  getArticlesAction,
  upsertArticleAction,
} from '@/lib/actions/article.actions';
import { type ArticleFormValues } from '@/schemas';
import { Filter, Loader2, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AdminArtikelPage() {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(
    null
  );

  // Confirm Delete Dialog State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    let isMounted = true;

    async function loadArticles() {
      try {
        const data = await getArticlesAction();
        if (isMounted) {
          setArticles((data as ArticleItem[]) || []);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          toast({
            title: 'Gagal Memuat Data',
            description: 'Tidak dapat mengambil daftar artikel.',
            variant: 'destructive',
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadArticles();

    return () => {
      isMounted = false;
    };
  }, [toast]);

  const handleOpenAdd = () => {
    setSelectedArticle(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ArticleItem) => {
    setSelectedArticle(item);
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (values: ArticleFormValues) => {
    const res = await upsertArticleAction(values);

    if (res.success && res.data) {
      const updatedItem = res.data as ArticleItem;

      setArticles((prev) => {
        const index = prev.findIndex((a) => a.id === updatedItem.id);
        if (index !== -1) {
          const next = [...prev];
          next[index] = updatedItem;
          return next;
        } else {
          return [updatedItem, ...prev];
        }
      });

      setIsModalOpen(false);

      toast({
        title: 'Artikel Disimpan',
        description: 'Data artikel berhasil diperbarui.',
      });

      return { success: true };
    } else {
      toast({
        title: 'Gagal Menyimpan',
        description: res.message || 'Terjadi kesalahan saat menyimpan artikel.',
        variant: 'destructive',
      });

      return {
        success: false,
        message: res.message || 'Gagal menyimpan data artikel.',
      };
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    const res = await deleteArticleAction(deleteTargetId);
    setIsDeleting(false);

    if (res.success) {
      setArticles((prev) => prev.filter((a) => a.id !== deleteTargetId));
      setDeleteTargetId(null);

      toast({
        title: 'Artikel Dihapus',
        description: 'Artikel berhasil dihapus dari sistem.',
      });
    } else {
      toast({
        title: 'Gagal Menghapus',
        description: res.message || 'Artikel tidak dapat dihapus.',
        variant: 'destructive',
      });
    }
  };

  const filteredArticles = articles.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter
      ? item.category === categoryFilter
      : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manajemen Artikel
          </h1>
          <p className="text-xs text-slate-500">
            Kelola artikel edukasi, berita travel, dan panduan ibadah umroh.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all shadow-xs"
        >
          <Plus className="h-4 w-4" /> Tulis Artikel Baru
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul artikel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500 bg-white"
            >
              <option value="">-- Semua Kategori --</option>
              <option value="Panduan Umroh">Panduan Umroh</option>
              <option value="Tips & Trik">Tips & Trik</option>
              <option value="Destinasi & Ziarah">Destinasi & Ziarah</option>
              <option value="Berita & Pengumuman">Berita & Pengumuman</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat daftar artikel...
        </div>
      ) : (
        <ArticleTable
          data={filteredArticles}
          onEdit={handleOpenEdit}
          onDelete={(id) => setDeleteTargetId(id)}
        />
      )}

      <ArticleFormModal
        key={
          selectedArticle?.id || (isModalOpen ? 'modal-open' : 'modal-closed')
        }
        isOpen={isModalOpen}
        initialData={selectedArticle}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        isLoading={isDeleting}
        title="Hapus Artikel?"
        description="Artikel ini akan dipindahkan ke folder sampah."
        confirmLabel="Ya, Hapus Artikel"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
