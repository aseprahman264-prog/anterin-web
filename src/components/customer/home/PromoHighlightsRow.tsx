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
  selectedTag?: string | null;
  onSelectHighlight?: (tag: string | null) => void;
}

export default function PromoHighlightsRow({
  selectedTag,
  onSelectHighlight,
}: PromoHighlightsRowProps) {
  const [items, setItems] = useState<PromoHighlightItem[]>(
    DEFAULT_PROMO_HIGHLIGHTS
  );
  const [internalSelectedTag, setInternalSelectedTag] = useState<string | null>(
    null
  );
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const trackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const offsetRef = useRef(0);

  const activeSelectedTag =
    selectedTag !== undefined ? selectedTag : internalSelectedTag;

  const handleSelectTag = (nextTag: string | null) => {
    setInternalSelectedTag(nextTag);
    onSelectHighlight?.(nextTag);
  };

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

  // Gerak jalan lurus biasa saja (pelan & mulus tanpa naik-turun)
  useEffect(() => {
    if (items.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 24;
    const itemWidthPx = 108; // 96px + 12px margin
    const singleSetPx = items.length * itemWidthPx;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const track = trackRef.current;
      if (track && !pausedRef.current && !activeSelectedTag) {
        offsetRef.current = (offsetRef.current + speedPxPerSec * dt) % singleSetPx;
        track.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0px, 0px)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [items, activeSelectedTag]);

  if (items.length === 0) return null;

  const trackItems = [...items, ...items, ...items];

  return (
    <section
      aria-label="Sorotan Kategori Promo"
      className="-mx-4 sm:-mx-6 relative overflow-hidden py-1"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') pausedRef.current = true;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') pausedRef.current = false;
      }}
    >
      <div
        ref={trackRef}
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          width: 'max-content',
          willChange: 'transform',
        }}
        className="items-center select-none"
      >
        {trackItems.map((item, idx) => {
          const isActive = activeSelectedTag === item.filter_tag;
          const hasImage =
            Boolean(item.image_url?.trim()) && !brokenImages[item.id];

          return (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={() => handleSelectTag(isActive ? null : item.filter_tag)}
              style={{ width: '96px', marginRight: '12px' }}
              className={`shrink-0 flex flex-col items-center justify-center transition-transform duration-200 cursor-pointer ${
                isActive
                  ? 'scale-105 drop-shadow-[0_6px_12px_rgba(230,0,35,0.28)]'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              {hasImage ? (
                <div className="w-24 h-20 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.label}
                    draggable={false}
                    onError={() =>
                      setBrokenImages((prev) => ({
                        ...prev,
                        [item.id]: true,
                      }))
                    }
                    className="w-full h-full object-contain mix-blend-multiply pointer-events-none"
                  />
                </div>
              ) : (
                <div className="w-20 flex flex-col items-center gap-1.5 py-1">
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