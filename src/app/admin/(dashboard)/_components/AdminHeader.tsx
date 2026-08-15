'use client';

import { createClient } from '@/lib/supabase/client';
import { ChevronDown, LogOut, Menu, ShieldCheck, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface AdminHeaderProps {
  userProfile: {
    fullName: string;
    role: string;
  };
  onToggleMobileMenu: () => void;
}

export function AdminHeader({
  userProfile,
  onToggleMobileMenu,
}: AdminHeaderProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Ambil inisial nama secara otomatis dari database
  const initials =
    userProfile.fullName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'AD';

  // Handling klik di luar area dropdown untuk menutup menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30">
      <button
        onClick={onToggleMobileMenu}
        className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
        aria-label="Buka Menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* User Profile Dropdown Menu */}
      <div className="relative ml-auto" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsProfileOpen((prev) => !prev)}
          className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer group"
        >
          <div className="text-right hidden sm:block">
            <span className="block text-xs font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
              {userProfile.fullName}
            </span>
            <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              {userProfile.role}
            </span>
          </div>

          <div className="h-9 w-9 bg-slate-900 text-amber-500 font-bold text-xs rounded-xl flex items-center justify-center border border-amber-500/30 shadow-xs">
            {initials}
          </div>

          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
              isProfileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Popover Menu Avatar */}
        {isProfileOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
              <p className="text-xs font-bold text-slate-900 truncate">
                {userProfile.fullName}
              </p>
              <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 mt-1">
                {userProfile.role}
              </span>
            </div>

            <div className="px-1 py-1">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  router.push('/admin/profile');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <User className="h-4 w-4 text-slate-400" />
                <span>Pengaturan Profil</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  router.push('/admin/profile/security');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                <span>Keamanan Akun</span>
              </button>
            </div>

            <div className="border-t border-slate-100 pt-1 mt-1 px-1">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-red-500" />
                <span>Keluar Sesi (Logout)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
