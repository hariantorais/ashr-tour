import AlertSystem from '@/components/admin/AlertSystem';
import DailyRegistrationsChart from '@/components/admin/DailyRegistrationsChart';
import DocumentStatusChart from '@/components/admin/DocumentStatusChart';
import QuotaUsageChart from '@/components/admin/QuotaUsageChart';
import { AlertTriangle, CreditCard, Package, Users } from 'lucide-react';

export default async function AdminDashboardPage() {
  // Simulasi/Fetch data teragregasi dari Supabase DB
  const stats = {
    totalJamaah: 128,
    activePackages: 6,
    pendingPayments: 14,
    expiringPassports: 5,
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Ringkasan Operasional Dashboard
          </h1>
          <p className="text-xs text-slate-500">
            Pantau aktivitas pendaftaran, dokumen, dan kuota keberangkatan
            secara real-time.
          </p>
        </div>
      </div>

      {/* Alert System Component */}
      <AlertSystem />

      {/* Aggregated Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Total Jamaah
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {stats.totalJamaah} Orang
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Paket Aktif
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {stats.activePackages} Paket
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Menunggu Pelunasan
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {stats.pendingPayments} Jamaah
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Paspor Kedaluwarsa
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {stats.expiringPassports} Berkas
            </h3>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            Grafik Pendaftaran Harian (30 Hari)
          </h2>
          <DailyRegistrationsChart />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            Penggunaan Kuota Kursi
          </h2>
          <QuotaUsageChart />
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-4">
          Status Kelengkapan Dokumen Jamaah
        </h2>
        <DocumentStatusChart />
      </div>
    </div>
  );
}
