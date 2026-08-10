'use client';

import { CheckCircle2, History, Key } from 'lucide-react';
import { useState } from 'react';

export default function AdminProfilePage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Profil &amp; Keamanan Akun
        </h1>
        <p className="text-xs text-slate-500">
          Kelola kata sandi, autentikasi dua faktor (2FA), dan log aktivitas
          login.
        </p>
      </div>

      {isSaved && (
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Perubahan keamanan berhasil disimpan.</span>
        </div>
      )}

      {/* Form Ganti Password */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Key className="h-4 w-4 text-amber-500" /> Ganti Kata Sandi
        </h2>
        <form
          onSubmit={handlePasswordChange}
          className="space-y-4 text-xs max-w-md"
        >
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Kata Sandi Saat Ini
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Kata Sandi Baru
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs transition-all cursor-pointer"
          >
            Perbarui Kata Sandi
          </button>
        </form>
      </div>

      {/* Activity Log */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
          <History className="h-4 w-4 text-amber-500" /> Log Aktivitas Login
        </h2>
        <div className="text-xs text-slate-600 space-y-2">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span>Login Sesi Chrome (Windows) - 180.252.xxx.xxx</span>
            <span className="font-semibold text-slate-400">
              Hari ini, 12:13 WITA
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
