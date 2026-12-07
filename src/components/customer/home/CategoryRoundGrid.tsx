'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, RotateCcw, Utensils } from 'lucide-react';

export const ROUND_CATEGORIES_10 = [
  {
    id: 'nasi_goreng',
    label: 'Nasi goreng',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'ayam_bebek',
    label: 'Ayam & bebek',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'bakso_soto',
    label: 'Bakso & soto',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1583032015879-e5022cb87c3b?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'seblak_pedas',
    label: 'Seblak & pedas',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'mie_bakmie',
    label: 'Mie & bakmie',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'sate',
    label: 'Sate',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'martabak',
    label: 'Martabak',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'jajanan_gorengan',
    label: 'Jajanan',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'kopi_es_teh',
    label: 'Kopi & es teh',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'aneka_nasi',
    label: 'Aneka nasi',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80',
  },
];

export const ALL_CUISINE_CATEGORIES = [
  {
    id: 'asli_indonesia',
    label: 'Masakan Sunda & Rumahan',
    isIndonesia: true,
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'ayam_bebek',
    label: 'Ayam & bebek',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'bakso_soto',
    label: 'Bakso & soto',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1583032015879-e5022cb87c3b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'seblak_pedas',
    label: 'Seblak & pedas',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'nasi_goreng',
    label: 'Nasi goreng',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'mie_bakmie',
    label: 'Mie & bakmie',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'sate',
    label: 'Sate',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'martabak',
    label: 'Martabak',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'bubur_sarapan',
    label: 'Bubur & sarapan',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'jajanan_gorengan',
    label: 'Gorengan & jajanan',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'kopi_es_teh',
    label: 'Kopi & es teh',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'minuman_segar',
    label: 'Minuman segar & boba',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'roti_kue',
    label: 'Roti & kue basah',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'seafood_ikan',
    label: 'Seafood & ikan bakar',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'cepat_saji',
    label: 'Ayam geprek & cepat saji',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'daging_sop',
    label: 'Daging, sop & gule',
    filterVal: 'Makanan & Minuman',
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'manis_dessert',
    label: 'Es campur & dessert',
    filterVal: 'Kopi & Jajanan',
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'sembako_harian',
    label: 'Sembako & warung',
    filterVal: 'Sembako & Kelontong',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=320&q=80',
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
  const [showAllPage, setShowAllPage] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!showAllPage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showAllPage]);

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#FFF5F6] border border-[#E60023]/15 text-[#E60023] flex items-center justify-center shrink-0 mt-0.5">
              <Utensils className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-extrabold text-[15px] sm:text-base text-[#1F1F1F] leading-tight">
                Kuliner sesuai seleramu
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">
                Nanti kami ANTERiN.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllPage(true)}
            className="px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-[#2ECC71] text-emerald-700 hover:text-white text-xs font-extrabold transition cursor-pointer shrink-0"
          >
            Lihat Semua
          </button>
        </div>

        {/* 2 Baris Grid 5 Kolom (10 Kuliner UMKM Lokal) */}
        <div className="grid grid-cols-5 gap-x-2 gap-y-3.5 pt-0.5">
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
                className="flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border bg-white shadow-2xs transition ${
                    active
                      ? 'border-2 border-[#E60023] ring-2 ring-[#E60023]/20 scale-105'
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
                  className={`text-[11px] sm:text-xs text-center leading-tight line-clamp-1 w-full ${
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

      {/* LAYAR PENUH "← Aneka kuliner" DENGAN GRID 3 KOLOM SAAT DIKLIK LIHAT SEMUA */}
      {typeof document !== 'undefined' &&
        showAllPage &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-white flex flex-col">
            {/* Top Header Persis Referensi: "← Aneka kuliner" */}
            <div className="sticky top-0 z-10 bg-white border-b border-zinc-100">
              <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAllPage(false)}
                    aria-label="Kembali"
                    className="w-9 h-9 -ml-1.5 rounded-full hover:bg-zinc-100 text-[#1F1F1F] flex items-center justify-center cursor-pointer transition"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">
                    Aneka kuliner
                  </h3>
                </div>

                {selectedRoundId && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setShowAllPage(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF5F6] text-[#E60023] text-xs font-extrabold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Grid 3 Kolom Piring Bulat Besar */}
            <div className="no-scrollbar flex-1 overflow-y-auto">
              <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 pb-12">
                <div className="grid grid-cols-3 gap-x-3.5 gap-y-6">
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
                          setShowAllPage(false);
                        }}
                        className="flex flex-col items-start text-left gap-2 cursor-pointer group"
                      >
                        <div
                          className={`w-full aspect-square rounded-full overflow-hidden border bg-zinc-50 shadow-2xs flex items-center justify-center transition ${
                            active
                              ? 'border-2 border-[#2ECC71] ring-3 ring-[#2ECC71]/25 scale-[1.02]'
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
                            <Utensils className="w-8 h-8 text-[#E60023]/50" />
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 px-0.5">
                          <p
                            className={`text-xs sm:text-sm leading-tight line-clamp-2 ${
                              active
                                ? 'font-extrabold text-[#2ECC71]'
                                : 'font-semibold text-[#1F1F1F]'
                            }`}
                          >
                            {item.label}
                          </p>

                          {item.isIndonesia && (
                            <span className="inline-block w-4 h-2.5 rounded-[2px] overflow-hidden border border-zinc-200 shrink-0">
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