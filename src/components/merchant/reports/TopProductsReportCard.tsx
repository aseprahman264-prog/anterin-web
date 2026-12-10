/* eslint-disable @next/next/no-img-element */
'use client';

import { Flame, Award } from 'lucide-react';

export interface TopProductStat {
  productId: string;
  name: string;
  quantitySold: number;
  totalRevenue: number;
}

interface TopProductsReportCardProps {
  items: TopProductStat[];
}

const RANK_BADGE_COLORS = [
  'bg-amber-500 text-white',
  'bg-sky-500 text-white',
  'bg-[#00AA13] text-white',
  'bg-[#E6F7E8] text-[#00880F]',
  'bg-zinc-100 text-zinc-700',
];

export default function TopProductsReportCard({ items }: TopProductsReportCardProps) {
  const maxQty = Math.max(...items.map((i) => i.quantitySold), 1);

  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">Menu Terlaris Toko</h2>
            <p className="text-[11px] text-zinc-500">
              Produk dengan jumlah penjualan tertinggi pada periode terpilih
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold shrink-0">
          <Award className="w-3 h-3" />
          <span>Top {items.length}</span>
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-8 px-4 text-center flex flex-col items-center justify-center space-y-3 bg-zinc-50/70 rounded-2xl border border-dashed border-zinc-200">
          <div className="w-28 h-28 flex items-center justify-center">
            <img
              src="/images/empty-food.png"
              alt="Belum Ada Data Penjualan Menu"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-black text-[#1F1F1F]">
              Belum Ada Data Penjualan Menu
            </p>
            <p className="text-[11px] text-zinc-500 max-w-xs mx-auto leading-relaxed">
              Menu terlaris akan muncul otomatis setelah ada transaksi berstatus selesai.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const barWidth = Math.max(8, Math.round((item.quantitySold / maxQty) * 100));
            const rankStyle = RANK_BADGE_COLORS[idx] || 'bg-zinc-100 text-zinc-700';

            return (
              <div key={item.productId || item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg text-[11px] font-extrabold flex items-center justify-center shrink-0 ${rankStyle}`}
                    >
                      #{idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                      {item.name}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-[#00AA13]">
                      {item.quantitySold} terjual
                    </span>
                    <span className="text-[11px] font-bold text-zinc-400 ml-1.5">
                      • Rp {item.totalRevenue.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    style={{ width: `${barWidth}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#00880F] to-[#00AA13] transition-all duration-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}