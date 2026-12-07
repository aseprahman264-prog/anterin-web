'use client';

import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { Home, BadgePercent, Receipt, User as UserIcon } from 'lucide-react';

interface CustomerMobileNavProps {
  user: User | null;
  activeTab: 'home' | 'promo';
  activeOrdersCount: number;
  onSelectHome: () => void;
  onSelectPromo: () => void;
}

export default function CustomerMobileNav({
  user,
  activeTab,
  activeOrdersCount,
  onSelectHome,
  onSelectPromo,
}: CustomerMobileNavProps) {
  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-zinc-200/90 shadow-lg"
    >
      <div className="grid grid-cols-4 h-16">
        <button
          type="button"
          onClick={onSelectHome}
          className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
            activeTab === 'home' ? 'text-[#E60023]' : 'text-zinc-400 hover:text-[#1F1F1F]'
          }`}
        >
          <Home className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-extrabold">Beranda</span>
        </button>

        <button
          type="button"
          onClick={onSelectPromo}
          className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
            activeTab === 'promo' ? 'text-[#E60023]' : 'text-zinc-400 hover:text-[#1F1F1F]'
          }`}
        >
          <BadgePercent className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-extrabold">Promo</span>
        </button>

        <Link
          href={user ? '/orders' : '/auth'}
          className="relative flex flex-col items-center justify-center gap-0.5 text-zinc-400 hover:text-[#E60023] transition"
        >
          <div className="relative">
            <Receipt className="w-5 h-5 stroke-[2.2]" />
            {user && activeOrdersCount > 0 && (
              <span className="-top-1.5 -right-2.5 absolute min-w-[16px] h-4 px-1 rounded-full bg-[#2ECC71] text-white text-[9px] font-extrabold flex items-center justify-center">
                {activeOrdersCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-extrabold">Pesanan</span>
        </Link>

        <Link
          href={user ? '/profile' : '/auth'}
          className="flex flex-col items-center justify-center gap-0.5 text-zinc-400 hover:text-[#E60023] transition"
        >
          <UserIcon className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-extrabold">{user ? 'Akun' : 'Masuk'}</span>
        </Link>
      </div>
    </nav>
  );
}