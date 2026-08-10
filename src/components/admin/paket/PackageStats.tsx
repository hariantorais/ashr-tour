'use client';

import { DollarSign, FileText, Layers, Package } from 'lucide-react';
import { PackageItem } from './PackageTable';

interface PackageStatsProps {
  data: PackageItem[];
}

export default function PackageStats({ data }: PackageStatsProps) {
  const totalPackages = data.length;

  // Hitung jumlah paket yang memiliki E-Brochure PDF
  const withBrochure = data.filter((p) => Boolean(p.ebrochure_url)).length;

  // Cari kategori terbanyak
  const categoryCounts = data.reduce<Record<string, number>>((acc, curr) => {
    const cat = curr.category || 'Lainnya';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const topCategory =
    Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

  // Rata-rata harga dasar
  const avgPrice =
    totalPackages > 0
      ? Math.round(
          data.reduce((acc, curr) => acc + Number(curr.base_price || 0), 0) /
            totalPackages
        )
      : 0;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <Package className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Total Paket
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {totalPackages} Katalog
          </h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
          <Layers className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Kategori Dominan
          </p>
          <h3 className="text-lg font-extrabold text-slate-900 capitalize">
            {topCategory}
          </h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <DollarSign className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Rata-Rata Harga Dasar
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {formatRupiah(avgPrice)}
          </h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
          <FileText className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Kelengkapan Brosur
          </p>
          <h3 className="text-lg font-extrabold text-slate-900">
            {withBrochure}{' '}
            <span className="text-xs text-slate-400 font-normal">
              / {totalPackages} File
            </span>
          </h3>
        </div>
      </div>
    </div>
  );
}
