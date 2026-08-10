'use client';

import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { usePathname } from 'next/navigation';

export default function PublicLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Deteksi rute admin
  const isAdminRoute = pathname?.startsWith('/admin');

  // Jika sedang di rute /admin/*, jangan tampilkan Navbar & Footer landing page
  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
