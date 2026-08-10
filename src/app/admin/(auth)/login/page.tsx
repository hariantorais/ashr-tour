'use client';

import { createClient } from '@/lib/supabase/client';
import { AlertCircle, Loader2, Lock, Mail, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage('Email atau password yang Anda masukkan tidak sesuai.');
        return;
      }

      if (data.session) {
        // Redirect ke Dashboard Admin jika login berhasil
        router.push('/admin/dashboard');
        router.refresh();
      }
    } catch {
      setErrorMessage(
        'Terjadi kendala jaringan. Silakan coba beberapa saat lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Header Logo & Title */}
        <div className="bg-slate-950 p-8 text-center border-b border-amber-500/20">
          <div className="inline-flex p-3 bg-amber-500/10 rounded-2xl text-amber-500 mb-3 border border-amber-500/30">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-wide">
            Ashr Tour Admin
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Portal Operasional &amp; Keamanan Pendaftaran Umroh
          </p>
        </div>

        {/* Form Input */}
        <form onSubmit={handleLogin} className="p-8 space-y-5">
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-xl flex items-center gap-2.5 text-red-700 text-xs font-semibold">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Administrator
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ashrtour.com"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all bg-slate-50/50"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
              />
              <span>Ingat sesi saya</span>
            </label>
            <a
              href="#"
              className="text-amber-600 hover:text-amber-700 font-semibold"
            >
              Lupa Password?
            </a>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memverifikasi Sesi...</span>
              </>
            ) : (
              'Masuk ke Portal Admin'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
