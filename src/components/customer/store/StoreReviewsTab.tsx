'use client';

import { useState } from 'react';
import { Star, ChevronDown, User } from 'lucide-react';

export interface StoreReviewItem {
  id: string;
  rating?: number | null;
  comment?: string | null;
  image_url?: string | null;
  created_at?: string;
  productName: string;
  profiles?: { full_name?: string | null } | null;
}

interface StoreReviewsTabProps {
  avgRating: string;
  reviews: StoreReviewItem[];
  onSelectProductName: (productName: string) => void;
}

function ClocheStarsEmptyIllustration() {
  return (
    <svg
      width="124"
      height="96"
      viewBox="0 0 124 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto"
    >
      {/* Pegangan atas tudung saji */}
      <circle cx="52" cy="15" r="4" stroke="#D97706" strokeWidth="2.4" fill="#FEF3C7" />
      {/* Kubah tudung saji */}
      <path
        d="M20 55C20 35.67 34.3269 20 52 20C67.45 20 80.34 31.95 83.33 47.8"
        stroke="#D97706"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="#FEF3C7"
        fillOpacity="0.45"
      />
      {/* Piring bawah tudung saji */}
      <rect
        x="14"
        y="64"
        width="76"
        height="7"
        rx="3.5"
        stroke="#D97706"
        strokeWidth="2.4"
        fill="#FDE68A"
      />
      {/* Kotak bubble 3 bintang di kanan bawah */}
      <rect
        x="56"
        y="48"
        width="54"
        height="24"
        rx="4"
        fill="#FFFFFF"
        stroke="#E60023"
        strokeWidth="2.2"
      />
      <path
        d="M65 72L60 78V72"
        fill="#FFFFFF"
        stroke="#E60023"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* 3 Bintang kecil */}
      <path
        d="M69 54.5L70.4 57.3L73.5 57.7L71.25 59.9L71.8 63L69 61.5L66.2 63L66.75 59.9L64.5 57.7L67.6 57.3L69 54.5Z"
        stroke="#F59E0B"
        strokeWidth="1.6"
        fill="#FEF3C7"
      />
      <path
        d="M83 54.5L84.4 57.3L87.5 57.7L85.25 59.9L85.8 63L83 61.5L80.2 63L80.75 59.9L78.5 57.7L81.6 57.3L83 54.5Z"
        stroke="#F59E0B"
        strokeWidth="1.6"
        fill="#FEF3C7"
      />
      <path
        d="M97 54.5L98.4 57.3L101.5 57.7L99.25 59.9L99.8 63L97 61.5L94.2 63L94.75 59.9L92.5 57.7L95.6 57.3L97 54.5Z"
        stroke="#F59E0B"
        strokeWidth="1.6"
        fill="#FEF3C7"
      />
    </svg>
  );
}

export default function StoreReviewsTab({
  reviews,
  onSelectProductName,
}: StoreReviewsTabProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'star' | 'comment' | 'photo'>('all');
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [tempSelectedStar, setTempSelectedStar] = useState<number | null>(null);
  const [showStarSheet, setShowStarSheet] = useState(false);

  const commentCount = reviews.filter((r) => Boolean(r.comment && r.comment.trim())).length;
  const photoCount = reviews.filter((r) => Boolean(r.image_url)).length;

  const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    const val = Math.round(Number(r.rating || 0));
    if (val >= 1 && val <= 5) {
      starCounts[val] += 1;
    }
  });

  const displayedReviews = reviews.filter((rev) => {
    if (filterMode === 'comment') {
      return Boolean(rev.comment && rev.comment.trim());
    }
    if (filterMode === 'photo') {
      return Boolean(rev.image_url);
    }
    if (filterMode === 'star' && selectedStar !== null) {
      return Math.round(Number(rev.rating || 0)) === selectedStar;
    }
    return true;
  });

  const handleOpenStarSheet = () => {
    setTempSelectedStar(selectedStar);
    setShowStarSheet(true);
  };

  const handleApplyStarFilter = () => {
    setSelectedStar(tempSelectedStar);
    setFilterMode(tempSelectedStar !== null ? 'star' : 'all');
    setShowStarSheet(false);
  };

  const handleResetStarFilter = () => {
    setTempSelectedStar(null);
    setSelectedStar(null);
    setFilterMode('all');
    setShowStarSheet(false);
  };

  return (
    <div className="p-3.5 sm:p-5 space-y-5">
      {/* 4 KOTAK FILTER SEJAJAR */}
      <div className="grid grid-cols-4 gap-2">
        {/* 1. Semua */}
        <button
          type="button"
          onClick={() => {
            setFilterMode('all');
            setSelectedStar(null);
          }}
          className={`py-2 px-1.5 rounded-lg border text-center transition cursor-pointer ${
            filterMode === 'all' && selectedStar === null
              ? 'border-[#E60023] bg-[#FFF5F6]/60 text-[#E60023]'
              : 'border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-zinc-300'
          }`}
        >
          <p className="text-[11px] sm:text-xs font-extrabold leading-tight">Semua</p>
          <p className="text-[10px] font-semibold mt-0.5 opacity-85">({reviews.length})</p>
        </button>

        {/* 2. Star Dropdown */}
        <button
          type="button"
          onClick={handleOpenStarSheet}
          className={`py-2 px-1.5 rounded-lg border text-center transition cursor-pointer ${
            filterMode === 'star' && selectedStar !== null
              ? 'border-[#E60023] bg-[#FFF5F6]/60 text-[#E60023]'
              : 'border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-zinc-300'
          }`}
        >
          <p className="text-[11px] sm:text-xs font-extrabold leading-tight inline-flex items-center justify-center gap-0.5">
            <span>Star</span>
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <ChevronDown className="w-3 h-3" />
          </p>
          <p className="text-[10px] font-semibold mt-0.5 opacity-85">
            ({selectedStar !== null ? `${selectedStar} Bintang` : 'Semua'})
          </p>
        </button>

        {/* 3. Dengan Komentar */}
        <button
          type="button"
          onClick={() => {
            setFilterMode('comment');
            setSelectedStar(null);
          }}
          className={`py-2 px-1.5 rounded-lg border text-center transition cursor-pointer ${
            filterMode === 'comment'
              ? 'border-[#E60023] bg-[#FFF5F6]/60 text-[#E60023]'
              : 'border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-zinc-300'
          }`}
        >
          <p className="text-[11px] sm:text-xs font-extrabold leading-tight">Dengan Komentar</p>
          <p className="text-[10px] font-semibold mt-0.5 opacity-85">({commentCount})</p>
        </button>

        {/* 4. Foto */}
        <button
          type="button"
          onClick={() => {
            setFilterMode('photo');
            setSelectedStar(null);
          }}
          className={`py-2 px-1.5 rounded-lg border text-center transition cursor-pointer ${
            filterMode === 'photo'
              ? 'border-[#E60023] bg-[#FFF5F6]/60 text-[#E60023]'
              : 'border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-zinc-300'
          }`}
        >
          <p className="text-[11px] sm:text-xs font-extrabold leading-tight">Foto</p>
          <p className="text-[10px] font-semibold mt-0.5 opacity-85">({photoCount})</p>
        </button>
      </div>

      {/* KONTEN ULASAN ATAU EMPTY STATE */}
      {displayedReviews.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
          <ClocheStarsEmptyIllustration />
          <p className="text-xs sm:text-sm font-semibold text-zinc-500">Belum ada peringkat</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-3.5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#FFF5F6] text-[#E60023] flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                      {rev.profiles?.full_name || 'Pelanggan Anterin'}
                    </p>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-3 h-3 ${
                            starIdx <= Math.round(Number(rev.rating || 5))
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-zinc-200 fill-zinc-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {rev.created_at && (
                  <span className="text-[10px] text-zinc-400 shrink-0">
                    {new Date(rev.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>

              {rev.comment && (
                <p className="text-xs text-zinc-700 leading-relaxed">{rev.comment}</p>
              )}

              {rev.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={rev.image_url}
                  alt={`Foto ulasan ${rev.productName}`}
                  className="w-20 h-20 rounded-xl object-cover border border-zinc-200"
                />
              )}

              <button
                type="button"
                onClick={() => onSelectProductName(rev.productName)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-[#FFF5F6] text-[11px] font-bold text-zinc-600 hover:text-[#E60023] cursor-pointer transition"
              >
                <span>Menu: {rev.productName}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* BOTTOM SHEET FILTER BINTANG */}
      {showStarSheet && (
        <div
          onClick={() => setShowStarSheet(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-2xs flex items-end justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-t-3xl border-t border-zinc-200 shadow-2xl overflow-hidden"
          >
            <div className="divide-y divide-zinc-100">
              {[5, 4, 3, 2, 1].map((starLevel) => {
                const isSelected = tempSelectedStar === starLevel;
                return (
                  <button
                    key={starLevel}
                    type="button"
                    onClick={() =>
                      setTempSelectedStar((prev) => (prev === starLevel ? null : starLevel))
                    }
                    className="w-full px-5 py-3.5 flex items-center gap-3.5 text-left hover:bg-zinc-50 transition cursor-pointer"
                  >
                    {/* Radio Circle */}
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#E60023]' : 'border-zinc-300'
                      }`}
                    >
                      {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#E60023]" />}
                    </span>

                    {/* Deretan Bintang + Jumlah */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: starLevel }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 text-amber-400 fill-amber-400"
                        />
                      ))}
                      <span className="ml-1.5 text-xs font-bold text-zinc-600">
                        {starCounts[starLevel]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Tombol Hapus & OK */}
            <div className="p-4 border-t border-zinc-100 grid grid-cols-2 gap-3 bg-white">
              <button
                type="button"
                onClick={handleResetStarFilter}
                className="py-2.5 rounded-lg border border-[#E60023] text-[#E60023] hover:bg-[#FFF5F6] text-xs sm:text-sm font-extrabold cursor-pointer transition"
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={handleApplyStarFilter}
                className="py-2.5 rounded-lg bg-[#E60023] hover:bg-[#C4001D] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}