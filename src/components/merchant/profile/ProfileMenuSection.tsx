/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface ProfileMenuItem {
  id: string;
  label: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: 'emerald' | 'rose' | 'amber' | 'sky';
  icon: any;
  iconBg: string;
  iconColor: string;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
}

interface ProfileMenuSectionProps {
  title: string;
  items: ProfileMenuItem[];
}

const BADGE_CLASSES: Record<string, string> = {
  emerald: 'bg-[#00AA13] text-white',
  rose: 'bg-[#E60023] text-white',
  amber: 'bg-amber-500 text-white',
  sky: 'bg-sky-500 text-white',
};

export default function ProfileMenuSection({ title, items }: ProfileMenuSectionProps) {
  return (
    <div className="space-y-2">
      <h2 className="px-1 text-xs font-extrabold text-zinc-500 tracking-wide">{title}</h2>

      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs divide-y divide-zinc-100 overflow-hidden">
        {items.map((item) => {
          const Icon = item.icon;
          const content = (
            <div className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/90 active:bg-zinc-100/70 transition cursor-pointer">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-9 h-9 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-4 h-4" />
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs sm:text-sm font-extrabold ${
                        item.danger ? 'text-[#E60023]' : 'text-[#1F1F1F]'
                      }`}
                    >
                      {item.label}
                    </span>

                    {item.badge && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          BADGE_CLASSES[item.badgeColor || 'emerald']
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {item.subtitle && (
                    <p className="text-[11px] text-zinc-500 truncate mt-0.5">{item.subtitle}</p>
                  )}
                </div>
              </div>

              <ChevronRight
                className={`w-4 h-4 shrink-0 ${
                  item.danger ? 'text-[#E60023]' : 'text-zinc-400'
                }`}
              />
            </div>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className="block">
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="w-full text-left block"
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}