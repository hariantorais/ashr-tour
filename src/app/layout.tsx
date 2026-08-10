import PublicLayoutWrapper from '@/components/layout/PublicLayoutWrapper';
import { ToastProvider } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import QueryProvider from '@/providers/QueryProvider'; // 👈 Import QueryProvider
import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Ashr Tour - Travel Umroh & Haji Plus Terpercaya',
  description:
    'Layanan pendaftaran Umroh dan Haji Plus resmi, aman, dan transparan.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn('font-sans', geist.variable)}>
      <body className="flex flex-col min-h-screen bg-white text-secondary font-sans antialiased">
        <QueryProvider>
          <ToastProvider>
            {/* PublicLayoutWrapper mengontrol tampil/tidaknya Navbar & Footer Landing Page berdasarkan URL */}
            <PublicLayoutWrapper>
              <main className="grow">{children}</main>
            </PublicLayoutWrapper>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
