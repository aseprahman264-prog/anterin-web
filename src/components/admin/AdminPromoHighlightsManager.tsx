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

  const activeSelectedTag =
    selectedTag !== undefined ? selectedTag : internalSelectedTag;

  const handleSelectTag = (nextTag: string | null) => {
    setInternalSelectedTag(nextTag);
    onSelectHighlight?.(nextTag);
  };

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  // Auto-scroll lembut infinite loop saat tidak disentuh user
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    const speedPxPerSec = 26;

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const el = scrollRef.current;
      if (
        el &&
        !isPausedRef.current &&
        !dragState.current.isDown &&
        !activeSelectedTag
      ) {
        const halfScroll = el.scrollWidth / 2;
        if (halfScroll > 0) {
          el.scrollLeft += speedPxPerSec * dt;
          if (el.scrollLeft >= halfScroll) {
            el.scrollLeft -= halfScroll;
          }
        }
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [items.length, activeSelectedTag]);

  const pauseTemporarily = (delayMs = 2500) => {
    isPausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, delayMs);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    isPausedRef.current = true;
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

  const handleMouseUp = () => {
    dragState.current.isDown = false;
    pauseTemporarily(2000);
  };

  if (items.length === 0) return null;

  const loopItems = items.length > 2 ? [...items, ...items] : items;

  return (
    <section
      aria-label="Sorotan Kategori Promo"
      className="-mx-4 sm:-mx-6 relative"
    >
      <style>{`
        @keyframes promoFloat3D {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-4px) rotate(1.5deg);
          }
        }
        @keyframes promoShine {
          0%, 65% {
            transform: translateX(-140%) skewX(-20deg);
          }
          100% {
            transform: translateX(220%) skewX(-20deg);
          }
        }
      `}</style>

      <div
        ref={scrollRef}
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          dragState.current.isDown = false;
          isPausedRef.current = false;
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={() => {
          isPausedRef.current = true;
        }}
        onTouchEnd={() => pauseTemporarily(2500)}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="no-scrollbar [&::-webkit-scrollbar]:hidden flex items-center gap-2.5 sm:gap-3.5 overflow-x-auto flex-nowrap px-4 sm:px-6 py-1.5 select-none cursor-grab active:cursor-grabbing"
      >
        {loopItems.map((item, idx) => {
          const isActive = activeSelectedTag === item.filter_tag;
          const hasImage =
            Boolean(item.image_url?.trim()) && !brokenImages[item.id];
          const floatDelay = `${(idx % items.length) * 0.35}s`;

          return (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={() => {
                if (dragState.current.moved) {
                  dragState.current.moved = false;
                  return;
                }
                handleSelectTag(isActive ? null : item.filter_tag);
              }}
              style={{
                animation: isActive
                  ? 'none'
                  : `promoFloat3D 3.2s ease-in-out ${floatDelay} infinite`,
              }}
              className={`relative overflow-hidden shrink-0 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer group ${
                isActive
                  ? 'scale-110 -translate-y-1 drop-shadow-[0_8px_14px_rgba(230,0,35,0.32)]'
                  : 'hover:scale-108 active:scale-95'
              }`}
            >
              {/* Kilau halus lewat berkala */}
              <span
                aria-hidden="true"
                style={{
                  animation: `promoShine 4.5s ease-in-out ${floatDelay} infinite`,
                }}
                className="pointer-events-none absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/45 to-transparent z-10"
              />

              {hasImage ? (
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