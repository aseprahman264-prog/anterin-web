'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, RotateCcw, Utensils } from 'lucide-react';

export interface CuisineCategoryItem {
  id: string;
  label: string;
  filterVal: string;
  image: string;
  isIndonesia?: boolean;
}

export const DEFAULT_CUISINE_CATEGORIES: CuisineCategoryItem[] = [
  {
    id: 'masakan-sunda',
    label: 'Masakan Sunda & Rumahan',
    isIndonesia: true,
    filterVal: 'Masakan Sunda',
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'ayam-bebek',
    label: 'Ayam & bebek',
    filterVal: 'Ayam',
    image:
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'bakso-soto',
    label: 'Bakso & soto',
    filterVal: 'Bakso',
    image:
      'https://images.unsplash.com/photo-1583032015879-e5022cb87c3b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'seblak-pedas',
    label: 'Seblak & pedas',
    filterVal: 'Seblak',
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'nasi-goreng',
    label: 'Nasi goreng',
    filterVal: 'Nasi Goreng',
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'mie-bakmie',
    label: 'Mie & bakmie',
    filterVal: 'Mie',
    image:
      'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'sate',
    label: 'Sate',
    filterVal: 'Sate',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'martabak',
    label: 'Martabak',
    filterVal: 'Martabak',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'bubur-sarapan',
    label: 'Bubur & sarapan',
    filterVal: 'Sarapan',
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'gorengan-jajanan',
    label: 'Gorengan & jajanan',
    filterVal: 'Jajanan',
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'kopi-es-teh',
    label: 'Kopi & es teh',
    filterVal: 'Kopi',
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'minuman-segar',
    label: 'Minuman segar & boba',
    filterVal: 'Minuman',
    image:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'roti-kue',
    label: 'Roti & kue basah',
    filterVal: 'Roti',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'seafood',
    label: 'Seafood & ikan bakar',
    filterVal: 'Seafood',
    image:
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'cepat-saji',
    label: 'Ayam geprek & cepat saji',
    filterVal: 'Cepat Saji',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'daging-sop',
    label: 'Daging, sop & gule',
    filterVal: 'Daging',
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'es-campur-dessert',
    label: 'Es campur & dessert',
    filterVal: 'Dessert',
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=320&q=80',
  },
  {
    id: 'sembako-warung',
    label: 'Sembako & warung',
    filterVal: 'Sembako',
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
  const [categories, setCategories] = useState<CuisineCategoryItem[]>(
    DEFAULT_CUISINE_CATEGORIES
  );
  const [showAllPage, setShowAllPage] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      const { data, error } = await supabase
        .from('food_categories')
        .select('round_id, label, filter_value, image_url')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!isMounted || error || !Array.isArray(data) || data.length === 0) return;

      const mapped: CuisineCategoryItem[] = data.map((row) => ({
        id: row.round_id,
        label: row.label,
        filterVal: row.filter_value,
        image: row.image_url,
        isIndonesia: row.round_id === 'masakan-sunda',
      }));
      setCategories(mapped);
    };

    void loadCategories();

    const channel = supabase
      .channel('food-categories-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'food_categories' },
        () => {
          void loadCategories();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!showAllPage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showAllPage]);

  const topCategories10 = categories.slice(0, 10);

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

        {/* 2 Baris Grid 5 Kolom — Ikon 3D Tampil Utuh Tanpa Bingkai/Crop */}
        <div className="grid grid-cols-5 gap-x-1.5 gap-y-3 pt-0.5">
          {topCategories10.map((cat) => {
            const active = selectedRoundId === cat.id;
            const isBroken = brokenImages[cat.id];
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
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center transition-transform duration-200 ${
                    active
                      ? 'scale-110 drop-shadow-[0_6px_10px_rgba(230,0,35,0.28)]'
                      : 'group-hover:scale-105'
                  }`}
                >
                  {!isBroken ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.image}
                      alt={cat.label}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [cat.id]: true }))
                      }
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <Utensils className="w-7 h-7 text-[#2ECC71]" />
                  )}
                </div>
                <span
                  className={`text-[11px] sm:text-xs text-center leading-tight line-clamp-1 w-full px-0.5 ${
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

      {/* LAYAR PENUH "← Aneka kuliner" DENGAN GRID 3 KOLOM */}
      {typeof document !== 'undefined' &&
        showAllPage &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-white flex flex-col">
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

            <div className="no-scrollbar flex-1 overflow-y-auto">
              <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 pb-12">
                <div className="grid grid-cols-3 gap-x-3 gap-y-5">
                  {categories.map((item) => {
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
                        className="flex flex-col items-center text-center gap-1.5 cursor-pointer group"
                      >
                        <div
                          className={`w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center transition-transform duration-200 ${
                            active
                              ? 'scale-105 drop-shadow-[0_6px_12px_rgba(46,204,113,0.35)]'
                              : 'group-hover:scale-105'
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
                              className="w-full h-full object-contain mix-blend-multiply"
                            />
                          ) : (
                            <Utensils className="w-8 h-8 text-[#2ECC71]" />
                          )}
                        </div>

                        <div className="flex items-center justify-center gap-1.5 px-0.5">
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