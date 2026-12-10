'use client';

import { useState } from 'react';
import { TicketPercent } from 'lucide-react';

interface PromoSlideItem {
  id?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  image_url?: string | null;
}

interface PromoInterludeCardProps {
  appName: string;
  slides: PromoSlideItem[];
  activeIndex: number;
  variant: 'first' | 'second';
  onNextSlide: () => void;
}

const VOUCHER_PRESETS = {
  first: {
    title: 'Promo Antar Hemat',
    description: 'Makan jadi lebih nikmat kalau ongkirnya hemat',
    badge: 'ONGKIRHEMAT',
    cardClass: 'bg-[#FFF5F6] border-[#E60023]/35',
    iconBoxClass: 'bg-gradient-to-br from-[#E60023] to-[#ff2a4b] text-white',
    badgeClass: 'bg-white border-[#E60023]/30 text-[#E60023]',
  },
  second: {
    title: 'Kilat Lokal Terdekat',
    description: 'Butuh makan diantar cepat? Pesan dari resto terdekat',
    badge: 'KILATLOKAL',
    cardClass: 'bg-[#E6F7E8]/75 border-[#00AA13]/40',
    iconBoxClass: 'bg-gradient-to-br from-[#00AA13] to-[#00880F] text-white',
    badgeClass: 'bg-white border-[#00AA13]/35 text-[#00880F]',
  },
};

export default function PromoInterludeCard({
  appName,
  slides,
  activeIndex,
  variant,
  onNextSlide,
}: PromoInterludeCardProps) {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const preset = VOUCHER_PRESETS[variant];
  const slide = slides.length > 0 ? slides[activeIndex % slides.length] : null;

  const imageKey = slide?.id || `${variant}-${activeIndex}`;
  const rawImageUrl = slide?.image_url?.trim() || '';
  const hasValidImage = Boolean(rawImageUrl) && !brokenImages[imageKey];

  const displayTitle = slide?.title || preset.title;
  const displayDesc = slide?.description || preset.description;
  const displayBadge = slide?.subtitle || preset.badge;

  return (
    <div className="py-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-extrabold text-xs sm:text-sm text-[#1F1F1F]">
          Cek yang menarik di {appName}
        </h3>

        {slides.length > 1 && (
          <div className="flex items-center gap-1">
            {slides.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  activeIndex % slides.length === idx
                    ? 'w-3.5 bg-[#00AA13]'
                    : 'w-1.5 bg-zinc-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {hasValidImage ? (
        <div
          onClick={() => slides.length > 1 && onNextSlide()}
          className="w-full aspect-[21/8] rounded-2xl overflow-hidden border border-zinc-200/80 bg-[#F4F6F4] shadow-2xs hover:shadow-sm transition cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rawImageUrl}
            alt={displayTitle}
            onError={() =>
              setBrokenImages((prev) => ({ ...prev, [imageKey]: true }))
            }
            className="w-full h-full object-cover object-center block"
          />
        </div>
      ) : (
        <div
          onClick={() => slides.length > 1 && onNextSlide()}
          className={`rounded-2xl border border-dashed ${preset.cardClass} px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-3 transition hover:brightness-[0.99] cursor-pointer`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl ${preset.iconBoxClass} flex items-center justify-center shrink-0 shadow-2xs`}
            >
              <TicketPercent className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <h4 className="font-extrabold text-xs sm:text-sm text-[#1F1F1F] leading-tight truncate">
                {displayTitle}
              </h4>
              <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">
                {displayDesc}
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-lg border font-mono text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide shrink-0 ${preset.badgeClass}`}
          >
            {displayBadge}
          </span>
        </div>
      )}
    </div>
  );
}