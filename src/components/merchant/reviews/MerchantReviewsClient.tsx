/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import { Star, Search } from 'lucide-react';
import ReviewSummaryCard from './ReviewSummaryCard';
import ReviewListCard, { StoreReviewItem } from './ReviewListCard';

export default function MerchantReviewsClient() {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<StoreReviewItem[]>([]);
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [search, setSearch] = useState('');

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

      if (!active) return;

      if (mData) {
        // Ambil seluruh produk milik toko beserta ulasannya (konsisten dengan Katalog Menu)
        const { data: prodRows } = await supabase
          .from('products')
          .select('id, name, image_url, product_reviews(id, rating, comment, created_at, profiles(full_name))')
          .eq('merchant_id', mData.id);

        if (active && Array.isArray(prodRows)) {
          const flattened: StoreReviewItem[] = [];
          prodRows.forEach((prod: any) => {
            const pReviews = Array.isArray(prod.product_reviews) ? prod.product_reviews : [];
            pReviews.forEach((r: any) => {
              flattened.push({
                id: String(r.id),
                rating: Number(r.rating || 5),
                comment: String(r.comment || ''),
                createdAt: r.created_at || new Date().toISOString(),
                customerName: r.profiles?.full_name || 'Pelanggan ANTERiN',
                productName: prod.name || 'Menu Toko',
                productImage: prod.image_url || null,
              });
            });
          });

          flattened.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setReviews(flattened);
        }
      }

      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const { averageRating, starCounts } = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (reviews.length === 0) {
      return { averageRating: 0, starCounts: counts };
    }

    let sum = 0;
    reviews.forEach((r) => {
      const rounded = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[rounded] = (counts[rounded] || 0) + 1;
      sum += r.rating;
    });

    return {
      averageRating: sum / reviews.length,
      starCounts: counts,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (selectedStar !== null && Math.round(r.rating) !== selectedStar) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = r.customerName.toLowerCase().includes(q);
        const matchProduct = r.productName.toLowerCase().includes(q);
        const matchComment = r.comment.toLowerCase().includes(q);
        return matchName || matchProduct || matchComment;
      }
      return true;
    });
  }, [reviews, selectedStar, search]);

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat ulasan toko..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman Identik dengan Card Header Kelola Pesanan */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center justify-between gap-3 overflow-hidden">
        <Star
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Star className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Ulasan &amp; Rating Toko
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                {reviews.length} Ulasan
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Pantau kepuasan pelanggan dan masukan untuk setiap menu toko
            </p>
          </div>
        </div>
      </div>

      {/* Ringkasan Rating & Distribusi Bintang */}
      <ReviewSummaryCard
        averageRating={averageRating}
        totalReviews={reviews.length}
        starCounts={starCounts}
        selectedStar={selectedStar}
        onSelectStar={setSelectedStar}
      />

      {/* Pencarian & Pill Filter Bintang */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#00AA13] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pembeli, nama menu, atau isi ulasan..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-2xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13] focus:ring-2 focus:ring-[#00AA13]/15 shadow-2xs"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedStar(null)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
              selectedStar === null
                ? 'bg-[#00AA13] text-white border-[#00AA13] shadow-2xs shadow-[#00AA13]/20'
                : 'bg-white text-zinc-600 border-zinc-200 hover:bg-emerald-50/70 hover:border-[#00AA13]/30'
            }`}
          >
            Semua ({reviews.length})
          </button>

          {[5, 4, 3, 2, 1].map((star) => {
            const active = selectedStar === star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedStar(active ? null : star)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 transition cursor-pointer ${
                  active
                    ? 'bg-[#00AA13] text-white border-[#00AA13] shadow-2xs shadow-[#00AA13]/20'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-emerald-50/70 hover:border-[#00AA13]/30'
                }`}
              >
                <span>{star}</span>
                <Star
                  className={`w-3 h-3 ${
                    active ? 'text-white fill-white' : 'text-amber-400 fill-amber-400'
                  }`}
                />
                <span>({starCounts[star] || 0})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Ulasan */}
      <ReviewListCard reviews={filteredReviews} />
    </div>
  );
}