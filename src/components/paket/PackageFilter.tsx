'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export default function PackageFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get('category') || 'Semua';

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === 'Semua' || !value) {
        params.delete(name);
      } else {
        params.set(name, value);
      }
      return params.toString();
    },
    [searchParams]
  );

  const handleCategoryChange = (category: string) => {
    const queryString = createQueryString('category', category);
    router.push(`/paket${queryString ? `?${queryString}` : ''}`, {
      scroll: false,
    });
  };

  const categories = ['Semua', 'Reguler', 'VIP', 'Plus Turki', 'Ramadhan'];

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => handleCategoryChange(cat)}
          type="button"
          className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
            currentCategory === cat
              ? 'bg-primary text-secondary shadow-xs'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
