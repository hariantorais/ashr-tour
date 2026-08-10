'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled Application Error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h2 className="text-2xl font-bold text-secondary mb-2">
        Terjadi Kesalahan Sistem
      </h2>
      <p className="text-gray-600 mb-6 max-w-md">
        Mohon maaf, sistem mengalami kendala teknis saat memuat halaman ini.
      </p>
      <button
        onClick={() => reset()}
        type="button"
        className="bg-primary hover:bg-primary-hover text-secondary font-bold px-6 py-2.5 rounded-md transition-all focus:ring-2 focus:ring-primary"
      >
        Coba Lagi
      </button>
    </div>
  );
}
