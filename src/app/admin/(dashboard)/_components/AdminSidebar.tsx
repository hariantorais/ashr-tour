'use client';

import {
  Building2,
  ChevronDown,
  CreditCard,
  FileText,
  LayoutDashboard,
  Package,
  Settings,
  Shield,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

interface AdminSidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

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
        { label: 'Grup', href: '/admin/grup' },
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

  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>(
    () => {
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

  return (
    <aside
      className={`
        fixed lg:static inset-y-0 left-0 z-50
        flex flex-col w-64 bg-slate-950 text-white border-r border-slate-800
        transition-transform duration-200 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Brand Header */}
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
          onClick={onCloseMobile}
          className="lg:hidden text-slate-400 hover:text-white p-1 cursor-pointer"
          aria-label="Tutup Menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav List */}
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
                pathname === child.href || pathname.startsWith(child.href + '/')
            );
          const isSingleActive = item.href ? pathname === item.href : false;
          const isOpen = Boolean(openSubmenus[item.label]);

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
                          onClick={onCloseMobile}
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

          return (
            <Link
              key={item.href}
              href={item.href || '#'}
              onClick={onCloseMobile}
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
    </aside>
  );
}
