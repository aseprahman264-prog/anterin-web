'use client';

import Link from 'next/link';
import { Store, Bike, ShoppingBag, ShieldCheck, MapPin, Zap } from 'lucide-react';

interface CustomerFooterProps {
  appName: string;
  tagline: string;
  logoUrl: string | null;
}

export default function CustomerFooter({
  appName,
  tagline,
  logoUrl,
}: CustomerFooterProps) {
  return (
    <footer className="bg-white text-zinc-600 border-t border-zinc-200/80 mt-16 relative">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-zinc-100">
          {/* Kolom 1: Brand & Deskripsi */}
          <div className="md:col-span-5 space-y-3">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={appName}
                className="h-14 w-auto object-contain"
              />
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#E60023] text-white font-extrabold flex items-center justify-center shadow-sm">
                  {appName.charAt(0)}
                </div>
                <span className="font-extrabold text-lg text-[#1F1F1F]">{appName}</span>
              </div>
            )}
            <p className="text-xs sm:text-sm text-[#2ECC71] font-extrabold">{tagline}</p>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Platform pesan-antar hyperlocal yang mendukung pertumbuhan UMKM sekitar serta menghadirkan pengiriman cepat oleh mitra kurir terverifikasi.
            </p>
          </div>

          {/* Kolom 2: Gabung Mitra */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1F1F1F]">
              Gabung Ekosistem {appName}
            </h3>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li>
                <Link
                  href="/auth"
                  className="flex items-center gap-2 hover:text-[#E60023] transition"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </span>
                  <span>Daftar Sebagai Pelanggan</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/auth"
                  className="flex items-center gap-2 hover:text-[#E60023] transition"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center">
                    <Store className="w-3.5 h-3.5" />
                  </span>
                  <span>Buka Toko / Mitra Penjual</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/auth"
                  className="flex items-center gap-2 hover:text-[#E60023] transition"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
                    <Bike className="w-3.5 h-3.5" />
                  </span>
                  <span>Daftar Mitra Kurir</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Keunggulan Layanan */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1F1F1F]">
              Jaminan Layanan
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#E60023] shrink-0" />
                <span>Pengantaran Cepat & Tepat</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2ECC71] shrink-0" />
                <span>Toko & Kurir Terverifikasi</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#E60023] shrink-0" />
                <span>Jangkauan Wilayah Lokal</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
          <p>
            © 2026 <span className="text-[#1F1F1F] font-extrabold">{appName}</span>. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-[#2ECC71] font-extrabold">
            Hyperlocal Food & Goods Delivery
          </p>
        </div>
      </div>
    </footer>
  );
}