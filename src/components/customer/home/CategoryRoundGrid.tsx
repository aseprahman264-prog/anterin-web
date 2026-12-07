'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, RotateCcw, Utensils } from 'lucide-react';

export const ROUND_CATEGORIES_10 = [
  {
    id: 'Makanan & Minuman',
    label: 'Timur Tengah',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'minuman',
    label: 'Minuman',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'sweets',
    label: 'Sweets',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'cepat_saji',
    label: 'Cepat saji',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'nasi_goreng',
    label: 'Nasi goreng',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'aneka_nasi',
    label: 'Aneka nasi',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'bakso_soto',
    label: 'Bakso & soto',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'jajanan',
    label: 'Jajanan',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'sembako',
    label: 'Sembako',
    filterVal: 'Sembako & Kelontong',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'kesehatan',
    label: 'Kesehatan',
    filterVal: 'Apotek & Kesehatan',
    image:
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=250&q=80',
  },
];

export const ALL_CUISINE_CATEGORIES = [
  {
    id: 'asli_indonesia',
    label: 'Asli Indonesia',
    isIndonesia: true,
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'ayam',
    label: 'Ayam',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'camilan',
    label: 'Camilan',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'sate',
    label: 'Sate',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'internasional',
    label: 'Internasional',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'chinese',
    label: 'Chinese',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'sarapan',
    label: 'Sarapan',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'aneka_nasi',
    label: 'Aneka Nasi',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'mie',
    label: 'Mie',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'cepat_saji',
    label: 'Makanan Cepat Saji',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'minuman',
    label: 'Minuman',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'bakso_soto',
    label: 'Bakso & Soto',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1583032015879-e5022cb87c3b?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'halal',
    label: 'Tersertifikasi Halal',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'kopi',
    label: 'Kopi',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'pencuci_mulut',
    label: 'Pencuci Mulut',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'daging_sapi',
    label: 'Daging Sapi',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'hidangan_laut',
    label: 'Hidangan Laut',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'roti_kue',
    label: 'Roti & Kue',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'sehat',
    label: 'Sehat',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'hidangan_jepang',
    label: 'Hidangan Jepang',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'martabak',
    label: 'Martabak',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'pizza_pasta',
    label: 'Pizza & Pasta',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'minimarket',
    label: 'Minimarket',
    filterVal: 'Sembako & Kelontong',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=250&q=80',
  },
  {
    id: 'bubble_tea',
    label: 'Bubble Tea',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=250&q=80',
  },
];

interface CategoryRoundGridProps {
  selectedRoundId: string | null;
  onSelectCategory: (roundId: string | null, filterVal: string) => void;
  onResetAll: () => void;
}

export default function CategoryRoundGrid({
  selectedRoundId,
  onSelectCategory,
  onResetAll,
}: CategoryRoundGridProps) {
  const [showAllSheet, setShowAllSheet] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!showAllSheet) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showAllSheet]);

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-[15px] sm:text-base text-[#1F1F1F]">
            Kuliner sesuai seleramu
          </h2>
          <button
            type="button"
            onClick={() => setShowAllSheet(true)}
            className="px-3 py-1 rounded-full bg-[#E60023]/10 hover:bg-[#E60023] text-[#E60023] hover:text-white text-[11px] font-extrabold transition cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>

        {/* 1 Baris Geser ke Samping Tanpa Scrollbar Browser */}
        <div className="overflow-hidden">
          <div
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="flex items-start gap-3 sm:gap-4 overflow-x-auto flex-nowrap py-1 -mb-4 pb-5 [&::-webkit-scrollbar]:hidden"
          >
            {ROUND_CATEGORIES_10.map((cat) => {
              const active = selectedRoundId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    if (active) {
                      onSelectCategory(null, 'Semua');
                    } else {
                      onSelectCategory(cat.id, cat.filterVal);
                    }
                  }}
                  className="w-[62px] sm:w-[70px] shrink-0 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 bg-white shadow-2xs transition ${
                      active
                        ? 'border-[#E60023] ring-2 ring-[#E60023]/25 scale-105'
                        : 'border-zinc-200/80 group-hover:border-[#E60023]/50'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span
                    className={`text-[10px] sm:text-xs text-center leading-tight line-clamp-1 w-full ${
                      active
                        ? 'font-extrabold text-[#E60023]'
                        : 'font-semibold text-[#1F1F1F]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* PORTAL KE DOCUMENT.BODY AGAR SELALU PAS DI TENGAH LAYAR / VIEWPORT */}
      {typeof document !== 'undefined' &&
        showAllSheet &&
        createPortal(
          <div
            onClick={() => setShowAllSheet(false)}
            className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl flex flex-col max-h-[84vh] overflow-hidden"
            >
              {/* Header Judul "Masakan" */}
              <div className="pt-2.5 sm:pt-4 pb-3 px-5 border-b border-zinc-100 shrink-0">
                <div className="w-9 h-1 rounded-full bg-zinc-300 mx-auto mb-3 sm:hidden" />
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">
                    Masakan
                  </h3>

                  <div className="flex items-center gap-2">
                    {selectedRoundId && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setShowAllSheet(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF5F6] text-[#E60023] text-[11px] font-extrabold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAllSheet(false)}
                      aria-label="Tutup Masakan"
                      className="w-8 h-8 rounded-full hover:bg-zinc-100 text-zinc-500 flex items-center justify-center cursor-pointer transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Grid 4 Kolom Kategori Masakan */}
              <div
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                className="px-4 sm:px-6 py-5 overflow-y-auto flex-1 [&::-webkit-scrollbar]:hidden"
              >
                <div className="grid grid-cols-4 gap-x-2.5 gap-y-5">
                  {ALL_CUISINE_CATEGORIES.map((item) => {
                    const active = selectedRoundId === item.id;
                    const isBroken = brokenImages[item.id];

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (active) {
                            onSelectCategory(null, 'Semua');
                          } else {
                            onSelectCategory(item.id, item.filterVal);
                          }
                          setShowAllSheet(false);
                        }}
                        className="flex flex-col items-center text-center gap-1.5 cursor-pointer group"
                      >
                        <div
                          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 bg-[#FFF5F6] shadow-2xs flex items-center justify-center transition ${
                            active
                              ? 'border-[#2ECC71] ring-2 ring-[#2ECC71]/25 scale-105'
                              : 'border-zinc-200/80 group-hover:border-[#E60023]/50'
                          }`}
                        >
                          {!isBroken ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.label}
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Utensils className="w-6 h-6 text-[#E60023]/50" />
                          )}
                        </div>

                        <div className="space-y-1 px-0.5 flex flex-col items-center">
                          <p
                            className={`text-[11px] sm:text-xs leading-tight line-clamp-2 ${
                              active
                                ? 'font-extrabold text-[#2ECC71]'
                                : 'font-semibold text-[#1F1F1F]'
                            }`}
                          >
                            {item.label}
                          </p>

                          {item.isIndonesia && (
                            <span className="inline-block w-4 h-2.5 rounded-[2px] overflow-hidden border border-zinc-200 shadow-2xs">
                              <span className="block w-full h-1/2 bg-[#E60023]" />
                              <span className="block w-full h-1/2 bg-white" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}