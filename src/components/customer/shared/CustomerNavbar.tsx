'use client';

import Link from 'next/link';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { Receipt, LogOut, LogIn, User } from 'lucide-react';

interface CustomerNavbarProps {
  appName: string;
  logoUrl: string | null;
  user: SupabaseUser | null;
  avatarUrl?: string | null;
  ordersCount: number;
  onToggleOrders: () => void;
  onLogout: () => void;
}

export default function CustomerNavbar({
  appName,
  logoUrl,
  user,
  avatarUrl,
  ordersCount,
  onToggleOrders,
  onLogout,
}: CustomerNavbarProps) {
  return (
    <header className="bg-white/95 backdrop-blur-md text-[#1F1F1F] sticky top-0 z-30 border-b border-zinc-200/80 shadow-2xs relative">
      <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={appName}
              className="h-10 sm:h-11 w-auto object-contain"
            />
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#E60023] flex items-center justify-center font-extrabold text-white shadow-sm shadow-[#E60023]/20">
                {appName.charAt(0)}
              </div>
              <span className="font-extrabold text-lg tracking-tight text-[#1F1F1F]">
                {appName}
              </span>
            </div>
          )}
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {user && (
            <>
              <button
                type="button"
                onClick={onToggleOrders}
                title="Pesanan Saya"
                aria-label="Pesanan Saya"
                className="relative p-2.5 rounded-xl bg-zinc-50 hover:bg-[#FFF5F6] border border-zinc-200/80 text-[#E60023] transition cursor-pointer"
              >
                <Receipt className="w-4 h-4" />
                {ordersCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2ECC71] text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
                    {ordersCount}
                  </span>
                )}
              </button>

              <Link
                href="/profile"
                title="Profil & Lokasi Google Maps"
                aria-label="Profil & Lokasi Google Maps"
                className="rounded-xl bg-zinc-50 hover:bg-[#FFF5F6] border border-zinc-200/80 text-[#1F1F1F] transition overflow-hidden flex items-center justify-center w-9 h-9"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="Profil"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </Link>
            </>
          )}

          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-xl bg-[#FFF5F6] hover:bg-[#E60023] border border-[#E60023]/20 text-[#E60023] hover:text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="px-4 py-2 rounded-xl bg-[#E60023] hover:bg-[#C4001D] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#E60023]/25 transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Masuk / Daftar</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}