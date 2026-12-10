/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  Pin,
  ArrowUp,
  ArrowDown,
  Utensils,
  CheckCircle2,
  Search,
} from 'lucide-react';

interface ShowcaseProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  is_featured: boolean;
}

export default function MerchantShowcaseClient() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ShowcaseProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'pinned'>('all');
  const [savedNotice, setSavedNotice] = useState(false);
  const [limitNotice, setLimitNotice] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setLoading(false);
        return;
      }

      const { data: mData } = await supabase
        .from('merchants')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        const { data: rows } = await supabase
          .from('products')
          .select('*')
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false });

        if (Array.isArray(rows)) {
          const mapped = rows.map((r: any) => ({
            id: String(r.id),
            name: r.name || 'Menu',
            category: r.category || 'Umum',
            price: Number(r.price || 0),
            image_url: r.image_url || null,
            is_featured: Boolean(r.is_featured),
          }));
          mapped.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
          setProducts(mapped);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const flashSaved = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleTogglePin = async (item: ShowcaseProduct) => {
    const nextPin = !item.is_featured;
    const pinnedCount = products.filter((p) => p.is_featured).length;

    if (nextPin && pinnedCount >= 3) {
      setLimitNotice(true);
      setTimeout(() => setLimitNotice(false), 2500);
      return;
    }

    setProducts((prev) =>
      prev
        .map((p) => (p.id === item.id ? { ...p, is_featured: nextPin } : p))
        .sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
    );

    await supabase.from('products').update({ is_featured: nextPin }).eq('id', item.id);
    flashSaved();
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    const index = products.findIndex((p) => p.id === id);
    const target = index + dir;
    if (index < 0 || target < 0 || target >= products.length) return;

    const copy = [...products];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setProducts(copy);
    flashSaved();
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchTab = filterTab === 'all' || item.is_featured;
      const matchSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchTab && matchSearch;
    });
  }, [products, filterTab, searchQuery]);

  if (loading) return <AnterinLoader fullScreen message="Memuat etalase toko..." />;

  const pinnedCount = products.filter((p) => p.is_featured).length;

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <Pin
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <Link
            href="/merchant"
            aria-label="Kembali ke Beranda Mitra"
            className="w-10 h-10 rounded-2xl bg-zinc-100 hover:bg-[#E6F7E8] text-[#1F1F1F] hover:text-[#00AA13] flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Pin className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Etalase &amp; Pin Menu
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                {pinnedCount}/3 Disematkan
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Sematkan hingga 3 menu terlaris agar tampil paling atas saat toko dibuka pembeli
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          {limitNotice && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              Maksimal 3 menu unggulan
            </span>
          )}
          {savedNotice && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E6F7E8] text-[#00AA13] text-xs font-extrabold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Etalase Tersimpan
            </span>
          )}
        </div>
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-zinc-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              filterTab === 'all'
                ? 'bg-[#00AA13] text-white shadow-2xs'
                : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-emerald-100'
            }`}
          >
            Semua Menu ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('pinned')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              filterTab === 'pinned'
                ? 'bg-[#00AA13] text-white shadow-2xs'
                : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-emerald-100'
            }`}
          >
            Menu Unggulan ({pinnedCount})
          </button>
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama menu atau kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>
      </div>

      {/* Daftar Menu Etalase */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs divide-y divide-zinc-100 overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/merchant/empty/etalase-empty.png"
              alt="Tidak ada menu ditemukan"
              className="w-28 h-28 object-contain mx-auto drop-shadow-xs"
            />
            <p className="text-sm font-extrabold text-[#1F1F1F]">Tidak ada menu ditemukan</p>
            <p className="text-xs text-zinc-500">
              Coba ubah filter tab atau kata kunci pencarian menu.
            </p>
          </div>
        ) : (
          filteredProducts.map((item) => {
            const globalIdx = products.findIndex((p) => p.id === item.id);
            return (
              <div
                key={item.id}
                className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 transition ${
                  item.is_featured ? 'bg-[#E6F7E8]/45' : 'hover:bg-zinc-50/70'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-100 overflow-hidden flex items-center justify-center shrink-0 border border-zinc-200/70">
                    {item.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Utensils className="w-5 h-5 text-[#00AA13]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                        {item.name}
                      </p>
                      {item.is_featured && (
                        <span className="px-2 py-0.5 rounded-full bg-[#00AA13] text-white text-[9px] font-extrabold">
                          Menu Unggulan
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      {item.category} • Rp {item.price.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(item.id, -1)}
                    disabled={globalIdx === 0}
                    title="Naikkan Urutan"
                    className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-[#E6F7E8] text-zinc-600 hover:text-[#00AA13] flex items-center justify-center disabled:opacity-30 cursor-pointer transition"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(item.id, 1)}
                    disabled={globalIdx === products.length - 1}
                    title="Turunkan Urutan"
                    className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-[#E6F7E8] text-zinc-600 hover:text-[#00AA13] flex items-center justify-center disabled:opacity-30 cursor-pointer transition"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePin(item)}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                      item.is_featured
                        ? 'bg-[#00AA13] text-white shadow-2xs'
                        : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-[#00AA13] hover:text-white'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                    <span>{item.is_featured ? 'Disematkan' : 'Sematkan'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}