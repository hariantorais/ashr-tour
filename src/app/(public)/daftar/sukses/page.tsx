import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function SuksesPage() {
  const cookieStore = await cookies();
  const regNumber = cookieStore.get('ashr_reg_success')?.value;

  // Proteksi Akses Langsung: Jika cookie tidak ada (user ketik URL manual/tanpa daftar), redirect ke /paket
  if (!regNumber) {
    redirect('/paket');
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-green-100 text-green-600">
        <CheckCircle2 className="h-12 w-12" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-secondary">
          Pendaftaran Berhasil!
        </h1>
        <p className="text-gray-600 text-sm">
          Terima kasih. Data pendaftaran Anda telah kami terima secara resmi.
        </p>
      </div>

      <div className="bg-offwhite p-6 rounded-2xl border border-gray-200 space-y-2">
        <span className="text-xs text-gray-500 uppercase tracking-wider block">
          Nomor Registrasi Anda
        </span>
        <span className="text-2xl font-mono font-extrabold text-primary">
          {regNumber}
        </span>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed max-w-md mx-auto">
        Notifikasi konfirmasi telah dikirimkan ke WhatsApp &amp; Email Anda. Tim
        konsultan kami akan menghubungi Anda dalam waktu 1x24 jam.
      </p>

      <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href="https://wa.me/6281234567890"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-md text-sm transition-all flex items-center justify-center gap-2"
        >
          <MessageCircle className="h-4 w-4" /> Konfirmasi ke Admin WhatsApp
        </a>
        <Link
          href="/paket"
          className="border border-gray-300 hover:border-primary text-secondary font-bold px-6 py-3 rounded-md text-sm transition-all flex items-center justify-center gap-2"
        >
          Kembali ke Katalog <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
