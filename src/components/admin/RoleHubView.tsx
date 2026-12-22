'use client';

import Link from 'next/link';
import { ArrowRight, LucideIcon } from 'lucide-react';

export interface RoleHubCardItem {
  href: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

interface RoleHubViewProps {
  roleBadge: string;
  title: string;
  subtitle: string;
  headerIcon: LucideIcon;
  accentColor: 'green' | 'red' | 'dark';
  items: RoleHubCardItem[];
}

export default function RoleHubView({
  roleBadge,
  title,
  subtitle,
  headerIcon: HeaderIcon,
  accentColor,
  items,
}: RoleHubViewProps) {
  const badgeStyle =
    accentColor === 'green'
      ? 'bg-[#F2FBF4] text-[#008A15] border-[#00B81D]/30'
      : accentColor === 'red'
      ? 'bg-[#FFF5F6] text-[#E60023] border-[#E60023]/25'
      : 'bg-zinc-100 text-[#111111] border-zinc-300';

  const iconBoxStyle =
    accentColor === 'green'
      ? 'bg-[#00B81D] text-white'
      : accentColor === 'red'
      ? 'bg-[#E60023] text-white'
      : 'bg-[#111111] text-white';

  return (
    <div className="space-y-6">
      {/* Header Banner Hub */}
      <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 flex">
          <div className="w-1/2 bg-[#00B81D]" />
          <div className="w-1/3 bg-[#E60023]" />
          <div className="w-1/6 bg-[#111111]" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl ${iconBoxStyle} flex items-center justify-center shrink-0`}
            >
              <HeaderIcon className="w-6 h-6" />
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wider mb-1.5 ${badgeStyle}`}
              >
                {roleBadge}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#111111]">{title}</h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-2xl">{subtitle}</p>
            </div>
          </div>

          <div className="shrink-0 bg-zinc-50 border border-zinc-200 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#111111]">
            {items.length} Modul Pengaturan
          </div>
        </div>
      </div>

      {/* Grid Kartu Menu Settingan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => {
          const CardIcon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group bg-white rounded-3xl border border-zinc-200 hover:border-[#00B81D] p-5 sm:p-6 transition flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl ${item.accentBg} ${item.accentText} border ${item.accentBorder} flex items-center justify-center shrink-0`}
                  >
                    <CardIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider mb-1 ${item.accentBg} ${item.accentText}`}
                    >
                      {item.badge}
                    </span>
                    <h2 className="text-base font-extrabold text-[#111111] group-hover:text-[#00B81D] transition">
                      {item.title}
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-extrabold text-[#111111] group-hover:text-[#00B81D] transition">
                <span>Buka Pengaturan</span>
                <span className="w-7 h-7 rounded-full bg-zinc-100 group-hover:bg-[#00B81D] group-hover:text-white flex items-center justify-center transition">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}