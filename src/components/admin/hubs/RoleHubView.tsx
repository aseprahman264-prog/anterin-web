'use client';

import Link from 'next/link';
import { ArrowUpRight, Layers, LucideIcon } from 'lucide-react';

export interface RoleHubCardItem {
  href: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  accentBg?: string;
  accentText?: string;
  accentBorder?: string;
}

interface RoleHubViewProps {
  roleBadge: string;
  title: string;
  subtitle: string;
  headerIcon: LucideIcon;
  accentColor?: 'green' | 'red' | 'dark';
  items: RoleHubCardItem[];
}

const SLIGHTLY_DEEPER_BRAND_THEMES = [
  {
    cardBg: 'bg-[#009E19] hover:bg-[#008A15]',
    border: 'border-[#008A15]',
    shadow: 'shadow-sm shadow-[#009E19]/25',
    iconBox: 'bg-white text-[#009E19] shadow-xs',
    badge: 'bg-white text-[#007D13] border-white',
    dot: 'bg-[#009E19]',
    watermark: 'text-[#008214]',
    arrow: 'bg-white text-[#007D13] group-hover:scale-110',
    desc: 'text-emerald-50',
  },
  {
    cardBg: 'bg-[#CC001F] hover:bg-[#B3001B]',
    border: 'border-[#B3001B]',
    shadow: 'shadow-sm shadow-[#CC001F]/25',
    iconBox: 'bg-white text-[#CC001F] shadow-xs',
    badge: 'bg-white text-[#AD001A] border-white',
    dot: 'bg-[#CC001F]',
    watermark: 'text-[#A8001A]',
    arrow: 'bg-white text-[#AD001A] group-hover:scale-110',
    desc: 'text-rose-50',
  },
  {
    cardBg: 'bg-[#0277BD] hover:bg-[#0266A3]',
    border: 'border-[#0266A3]',
    shadow: 'shadow-sm shadow-[#0277BD]/25',
    iconBox: 'bg-white text-[#0277BD] shadow-xs',
    badge: 'bg-white text-[#015D94] border-white',
    dot: 'bg-[#0277BD]',
    watermark: 'text-[#015A8F]',
    arrow: 'bg-white text-[#015D94] group-hover:scale-110',
    desc: 'text-sky-50',
  },
  {
    cardBg: 'bg-[#D97706] hover:bg-[#BD6605]',
    border: 'border-[#BD6605]',
    shadow: 'shadow-sm shadow-[#D97706]/25',
    iconBox: 'bg-white text-[#D97706] shadow-xs',
    badge: 'bg-white text-[#B45309] border-white',
    dot: 'bg-[#D97706]',
    watermark: 'text-[#B35E04]',
    arrow: 'bg-white text-[#B45309] group-hover:scale-110',
    desc: 'text-amber-50',
  },
  {
    cardBg: 'bg-[#0D8A7E] hover:bg-[#0A756B]',
    border: 'border-[#0A756B]',
    shadow: 'shadow-sm shadow-[#0D8A7E]/25',
    iconBox: 'bg-white text-[#0D8A7E] shadow-xs',
    badge: 'bg-white text-[#0B7369] border-white',
    dot: 'bg-[#0D8A7E]',
    watermark: 'text-[#096B62]',
    arrow: 'bg-white text-[#0B7369] group-hover:scale-110',
    desc: 'text-teal-50',
  },
];

export default function RoleHubView({
  roleBadge,
  title,
  subtitle,
  headerIcon: HeaderIcon,
  accentColor = 'green',
  items,
}: RoleHubViewProps) {
  const headerTheme =
    accentColor === 'red'
      ? {
          iconBox: 'bg-[#CC001F] text-white shadow-sm shadow-[#CC001F]/25',
          badge: 'bg-rose-50 text-[#CC001F] border-rose-200',
          dot: 'bg-[#CC001F]',
          watermark: 'text-rose-100',
          countIcon: 'text-[#CC001F]',
        }
      : accentColor === 'dark'
      ? {
          iconBox: 'bg-[#0277BD] text-white shadow-sm shadow-[#0277BD]/25',
          badge: 'bg-sky-50 text-[#0277BD] border-sky-200',
          dot: 'bg-[#0277BD]',
          watermark: 'text-sky-100',
          countIcon: 'text-[#0277BD]',
        }
      : {
          iconBox: 'bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25',
          badge: 'bg-emerald-50 text-[#008A15] border-emerald-200',
          dot: 'bg-[#009E19]',
          watermark: 'text-emerald-100',
          countIcon: 'text-[#009E19]',
        };

  return (
    <div className="space-y-4">
      {/* Header Banner Putih Bersih */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <HeaderIcon
          strokeWidth={1.3}
          className={`pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 ${headerTheme.watermark}`}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl ${headerTheme.iconBox} flex items-center justify-center shrink-0`}
            >
              <HeaderIcon className="w-5 h-5" />
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wider mb-1 ${headerTheme.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${headerTheme.dot}`} />
                {roleBadge}
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                {title}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">{subtitle}</p>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold text-slate-700">
            <Layers className={`w-3.5 h-3.5 ${headerTheme.countIcon}`} />
            <span>{items.length} Modul</span>
          </div>
        </div>
      </div>

      {/* Grid Kartu Warna Gojek & Brand Agak Gelap Sedikit */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item, idx) => {
          const CardIcon = item.icon;
          const theme = SLIGHTLY_DEEPER_BRAND_THEMES[idx % SLIGHTLY_DEEPER_BRAND_THEMES.length];

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative overflow-hidden rounded-2xl border ${theme.cardBg} ${theme.border} ${theme.shadow} p-4 transition-all flex items-start justify-between gap-3`}
            >
              <CardIcon
                strokeWidth={1.3}
                className={`pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${theme.watermark}`}
              />

              <div className="relative z-10 flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl ${theme.iconBox} flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-105`}
                >
                  <CardIcon className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wider mb-1 ${theme.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                    {item.badge}
                  </span>

                  <h2 className="text-xs sm:text-sm font-extrabold text-white leading-snug truncate">
                    {item.title}
                  </h2>
                  <p className={`text-[11px] mt-1 leading-relaxed line-clamp-2 ${theme.desc}`}>
                    {item.description}
                  </p>
                </div>
              </div>

              <span
                className={`relative z-10 w-6 h-6 rounded-lg shadow-xs ${theme.arrow} flex items-center justify-center shrink-0 transition-transform`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}