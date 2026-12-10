'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  BadgePercent,
  Flame,
  TrendingUp,
  Utensils,
  Zap,
  Trophy,
  Sparkles,
} from 'lucide-react';

export interface PromoHighlightItem {
  id: string;
  slug: string;
  label: string;
  filter_tag: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

const DEFAULT_PROMO_HIGHLIGHTS: PromoHighlightItem[] = [
  {
    id: 'ph-1',
    slug: 'menu-murah',
    label: 'Menu Murah',
    filter_tag: 'Menu Murah',
    image_url: '/icons/menu-murah.png',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'ph-2',
    slug: 'promo-hemat',
    label: 'Promo hemat',
    filter_tag: 'Promo hemat',
    image_url: '/icons/promo-hemat.png',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'ph-3',
    slug: 'terlaris',
    label: 'Terlaris',
    filter_tag: 'Terlaris',
    image_url: '/icons/terlaris.png',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'ph-4',
    slug: 'porsi-jumbo',
    label: 'Porsi Jumbo',
    filter_tag: 'Porsi Jumbo',
    image_url: '/icons/porsi-jumbo.png',
    sort_order: 4,
    is_active: true,
  },
  {
    id: 'ph-5',
    slug: 'siap-cepat',
    label: 'Siap Cepat',
    filter_tag: 'Siap Cepat',
    image_url: '/icons/siap-cepat.png',
    sort_order: 5,
    is_active: true,
  },
  {
    id: 'ph-6',
    slug: 'best-seller',
    label: 'Best Seller',
    filter_tag: 'Best Seller',
    image_url: '/icons/best-seller.png',
    sort_order: 6,
    is_active: true,
  },
];

function PlaceholderBadgeIcon({ slug }: { slug: string }) {
  switch (slug) {
    case 'menu-murah':
      return <BadgePercent className="w-7 h-7 text-[#2ECC71]" />;
    case 'promo-hemat':
      return <Flame className="w-7 h-7 text-[#E60023]" />;
    case 'terlaris':
      return <TrendingUp className="w-7 h-7 text-amber-500" />;
    case 'porsi-jumbo':
      return <Utensils className="w-7 h-7 text-[#E60023]" />;
    case 'siap-cepat':
      return <Zap className="w-7 h-7 text-amber-500" />;
    case 'best-seller':
      return <Trophy className="w-7 h-7 text-amber-500" />;
    default:
      return <Sparkles className="w-7 h-7 text-[#2ECC71]" />;
  }
}

interface PromoHighlightsRowProps {
  selectedTag: string | null;
  onSelectHighlight: (tag: string | null) => void;
}

export default function PromoHighlightsRow({
  selectedTag,
  onSelectHighlight,
}: PromoHighlightsRowProps) {
  const [items, setItems] = useState<PromoHighlightItem[]>(
    DEFAULT_PROMO_HIGHLIGHTS
  );
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Geser mulus (drag) tanpa scrollbar di HP maupun Desktop
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    let isMounted = true;

    const loadHighlights = async () => {
      const { data, error } = await supabase
        .from('promo_highlights')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!isMounted || error || !Array.isArray(data) || data.length === 0) return;
      setItems(data as PromoHighlightItem[]);
    };

    void loadHighlights();

    const channel = supabase
      .channel('promo-highlights-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'promo_highlights' },
        () => {
          void loadHighlights();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragState.current.isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 5) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  if (items.length === 0) return null;

  return (
    <section aria-label="Sorotan Kategori Promo" className="-mx-4 sm:-mx-6">
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="no-scrollbar [&::-webkit-scrollbar]:hidden flex items-center gap-2.5 sm:gap-3.5 overflow-x-auto flex-nowrap px-4 sm:px-6 py-1 select-none cursor-grab active:cursor-grabbing"
      >
        {items.map((item) => {
          const isActive = selectedTag === item.filter_tag;
          const hasImage =
            Boolean(item.image_url?.trim()) && !brokenImages[item.id];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (dragState.current.moved) {
                  dragState.current.moved = false;
                  return;
                }
                onSelectHighlight(isActive ? null : item.filter_tag);
              }}
              className={`shrink-0 flex flex-col items-center justify-center transition-transform duration-200 cursor-pointer group ${
                isActive
                  ? 'scale-105 drop-shadow-[0_6px_12px_rgba(230,0,35,0.28)]'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              {hasImage ? (
                /* Ikon 3D tampil utuh tanpa teks ganda karena sudah ada tulisan 3D di gambarnya */
                <div className="w-24 h-20 sm:w-28 sm:h-24 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.label}
                    draggable={false}
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="w-full h-full object-contain mix-blend-multiply pointer-events-none"
                  />
                </div>
              ) : (
                /* Tampilan cadangan jika file gambar belum ditaruh di public/icons/ */
                <div className="w-20 sm:w-24 flex flex-col items-center gap-1.5 py-1">
                  <div
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition ${
                      isActive
                        ? 'bg-[#FFF5F6] border-[#E60023]'
                        : 'bg-emerald-50/80 border-emerald-200/80'
                    }`}
                  >
                    <PlaceholderBadgeIcon slug={item.slug} />
                  </div>
                  <span
                    className={`text-[11px] font-extrabold text-center leading-tight line-clamp-1 ${
                      isActive ? 'text-[#E60023]' : 'text-[#1F1F1F]'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}