'use client';

import { Calendar, Edit2, ImageIcon, Trash2, User } from 'lucide-react';
import { ArticleItem } from './ArticleFormModal';

interface ArticleTableProps {
  data: ArticleItem[];
  onEdit: (item: ArticleItem) => void;
  onDelete: (id: string) => void;
}

export default function ArticleTable({
  data,
  onEdit,
  onDelete,
}: ArticleTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-xs text-slate-400 text-xs">
        Belum ada artikel yang ditemukan.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Cover</th>
              <th className="p-4">Judul Artikel</th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Penulis</th>
              <th className="p-4">Status</th>
              <th className="p-4">Tanggal Buat</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {data.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/50 transition-colors"
              >
                <td className="p-4">
                  {item.cover_image_url ? (
                    <div className="h-10 w-16 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.cover_image_url}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-10 w-16 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-300">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                  )}
                </td>
                <td className="p-4 max-w-md">
                  <div className="font-bold text-slate-900 line-clamp-1">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {item.excerpt}
                  </div>
                </td>
                <td className="p-4">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {item.category}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 font-medium text-slate-800">
                    <User className="h-3.5 w-3.5 text-slate-400" />{' '}
                    {item.author_name}
                  </div>
                </td>
                <td className="p-4">
                  {item.is_published ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                      Terbit
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                      Draft
                    </span>
                  )}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '-'}
                  </div>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 rounded-xl text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                      title="Edit Artikel"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-2 rounded-xl text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                      title="Hapus Artikel"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
