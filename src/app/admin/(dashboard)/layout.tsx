'use client';

import {
  Building2,
  ChevronDown,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Shield,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

interface SubNavItem {
  label: string;
  href: string;
}

interface NavItem {
  label: string;
  href?: string;
  icon: LucideIcon;
  children?: SubNavItem[];
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Route matching hierarkis (Menu & Submenu)
  const navItems: NavItem[] = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    {
      label: 'Katalog & Paket',
      icon: Package,
      children: [
        { label: 'Paket Umroh', href: '/admin/paket' },
        { label: 'Jadwal Keberangkatan', href: '/admin/jadwal' },
        { label: 'Itinerary Harian', href: '/admin/itinerary' },
      ],
    },
    {
      label: 'Data Jamaah',
      icon: Users,
      children: [
        { label: 'Pendaftaran & Seat', href: '/admin/pendaftaran' },
        { label: 'Data Master Jamaah', href: '/admin/jamaah' },
        { label: 'Kelompok Terbang', href: '/admin/grup' },
      ],
    },
    {
      label: 'Akomodasi & Logistik',
      icon: Building2,
      children: [
        { label: 'Hotel Mekkah/Madinah', href: '/admin/hotel' },
        { label: 'Transportasi Flight', href: '/admin/transportasi' },
      ],
    },
    { label: 'Artikel & Edukasi', href: '/admin/artikel', icon: FileText },
    { label: 'Pembayaran & DP', href: '/admin/pembayaran', icon: CreditCard },
    { label: 'Profil & Keamanan', href: '/admin/profile', icon: Settings },
  ];

  // State untuk menyimpan grup submenu mana yang sedang terbuka
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>(
    () => {
      // Otomatis buka submenu jika rute aktif berada di dalam anak grup tersebut
      const initialState: Record<string, boolean> = {};
      navItems.forEach((item) => {
        if (item.children) {
          const hasActiveChild = item.children.some((child) =>
            pathname.startsWith(child.href)
          );
          if (hasActiveChild) {
            initialState[item.label] = true;
          }
        }
      });
      return initialState;
    }
  );

  const toggleSubmenu = (label: string) => {
    setOpenSubmenus((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const handleLogout = async () => {
    await fetch('/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay Backdrop */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          flex flex-col w-64 bg-slate-950 text-white border-r border-slate-800
          transition-transform duration-200 ease-in-out
          ${
            isMobileSidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          }
        `}
      >
        {/* Header Sidebar / Brand Logo */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/30">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm tracking-wide text-white">
                Ashr Tour Admin
              </h2>
              <span className="text-[10px] text-amber-500 font-semibold uppercase">
                Management Portal
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 cursor-pointer"
            aria-label="Tutup Menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(
              item.children && item.children.length > 0
            );
            const isChildActive =
              hasChildren &&
              item.children?.some(
                (child) =>
                  pathname === child.href ||
                  pathname.startsWith(child.href + '/')
              );
            const isSingleActive = item.href ? pathname === item.href : false;
            const isOpen = Boolean(openSubmenus[item.label]);

            // Render Menu Utama dengan Submenu (Collapsible Group)
            if (hasChildren) {
              return (
                <div key={item.label} className="space-y-1">
                  <button
                    onClick={() => toggleSubmenu(item.label)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isChildActive
                        ? 'text-amber-400 bg-slate-900/80'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 ${
                          isChildActive ? 'text-amber-500' : 'text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Submenu Item List */}
                  {isOpen && (
                    <div className="pl-9 pr-2 py-1 space-y-1 border-l border-slate-800 ml-4">
                      {item.children?.map((child) => {
                        const isSubActive =
                          pathname === child.href ||
                          pathname.startsWith(child.href + '/');
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setIsMobileSidebarOpen(false)}
                            className={`block px-3 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                              isSubActive
                                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            // Render Single Menu Item (Tanpa Submenu)
            return (
              <Link
                key={item.href}
                href={item.href || '#'}
                onClick={() => setIsMobileSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isSingleActive
                    ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isSingleActive ? 'text-slate-950' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Sesi (Logout)</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10">
          <button
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            aria-label="Buka Menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            <div className="text-right">
              <span className="block text-xs font-bold text-slate-900">
                Administrator Utama
              </span>
              <span className="block text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Super Admin
              </span>
            </div>
            <div className="h-9 w-9 bg-slate-900 text-amber-500 font-bold text-xs rounded-xl flex items-center justify-center border border-amber-500/30">
              AU
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
