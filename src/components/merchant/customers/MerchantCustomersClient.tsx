/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  Users,
  Crown,
  Megaphone,
  Copy,
  Check,
  Search,
  MessageCircle,
} from 'lucide-react';

interface CustomerStats {
  key: string;
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
  tier: 'VIP' | 'Langganan' | 'Baru';
}

export default function MerchantCustomersClient() {
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState('Toko Kami');
  const [customers, setCustomers] = useState<CustomerStats[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'VIP' | 'Langganan' | 'Baru'>('all');
  const [promoMsg, setPromoMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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
        .select('id, store_name, name')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        const sName = mData.store_name || mData.name || 'Toko Kami';
        setStoreName(sName);
        setPromoMsg(
          `Halo Kak! Spesial pelanggan setia ${sName} di ANTERiN, hari ini ada promo hemat khusus buat Kakak. Yuk pesan sekarang sebelum kehabisan!`
        );

        const { data: ordRows } = await supabase
          .from('orders')
          .select(
            'id, user_id, customer_id, customer_name, customer_phone, subtotal_amount, subtotal, total_price, status, created_at, profiles(full_name, phone)'
          )
          .eq('merchant_id', mData.id)
          .neq('status', 'cancelled')
          .order('created_at', { ascending: false })
          .limit(300);

        if (Array.isArray(ordRows)) {
          const map = new Map<string, CustomerStats>();

          ordRows.forEach((o: any) => {
            const name =
              o.profiles?.full_name || o.customer_name || 'Pelanggan ANTERiN';
            const phone = String(o.profiles?.phone || o.customer_phone || '').trim();
            const key = String(o.user_id || o.customer_id || phone || name).toLowerCase();
            const spent = Number(o.subtotal_amount ?? o.subtotal ?? o.total_price ?? 0);

            const existing = map.get(key);
            if (!existing) {
              map.set(key, {
                key,
                name,
                phone,
                orderCount: 1,
                totalSpent: spent,
                lastOrderAt: o.created_at,
                tier: 'Baru',
              });
            } else {
              existing.orderCount += 1;
              existing.totalSpent += spent;
              if (new Date(o.created_at) > new Date(existing.lastOrderAt)) {
                existing.lastOrderAt = o.created_at;
              }
            }
          });

          const list = Array.from(map.values()).map((c) => ({
            ...c,
            tier: (c.orderCount >= 5
              ? 'VIP'
              : c.orderCount >= 2
              ? 'Langganan'
              : 'Baru') as CustomerStats['tier'],
          }));

          list.sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent);
          setCustomers(list);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchTier = tierFilter === 'all' || c.tier === tierFilter;
      const matchSearch =
        !searchQuery.trim() ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery);
      return matchTier && matchSearch;
    });
  }, [customers, tierFilter, searchQuery]);

  const vipCount = useMemo(
    () => customers.filter((c) => c.tier === 'VIP' || c.tier === 'Langganan').length,
    [customers]
  );

  const handleCopyBroadcast = (customer?: CustomerStats) => {
    const personalized = customer
      ? promoMsg.replace(/Kakak|Kak/gi, `Kak ${customer.name.split(' ')[0]}`)
      : promoMsg;
    void navigator.clipboard.writeText(personalized);
    const id = customer ? customer.key : 'template';
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getWaLink = (customer: CustomerStats) => {
    const cleaned = customer.phone.replace(/\D/g, '');
    if (!cleaned) return null;
    const normalized = cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned;
    const text = encodeURIComponent(
      promoMsg.replace(/Kakak|Kak/gi, `Kak ${customer.name.split(' ')[0]}`)
    );
    return `https://wa.me/${normalized}?text=${text}`;
  };

  if (loading) return <AnterinLoader fullScreen message="Memuat data pelanggan..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <Users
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
            <Users className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Pelanggan Setia &amp; Promo
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                {customers.length} Pembeli
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Kenali pelanggan langganan {storeName} &amp; kirim pesan promo biar repeat order
            </p>
          </div>
        </div>

        <span className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] text-xs font-extrabold">
          <Crown className="w-3.5 h-3.5 text-amber-500" />
          {vipCount} Pelanggan Loyal
        </span>
      </div>

      {/* Kartu Template Siaran Promo */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
                Pesan Siaran Promo Pelanggan
              </h2>
              <p className="text-[11px] text-zinc-500">
                Ubah teks promo di bawah lalu salin atau kirim ke pelanggan langganan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleCopyBroadcast()}
            className="px-3.5 py-2 rounded-xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            {copiedKey === 'template' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedKey === 'template' ? 'Tersalin' : 'Salin Teks'}</span>
          </button>
        </div>

        <textarea
          rows={2}
          value={promoMsg}
          onChange={(e) => setPromoMsg(e.target.value)}
          className="w-full p-3 border border-zinc-200 rounded-2xl text-xs font-medium text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
        />
      </div>

      {/* Filter & Daftar Pelanggan */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
        <div className="p-3.5 sm:p-4 bg-zinc-50/70 border-b border-zinc-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'VIP', 'Langganan', 'Baru'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  tierFilter === tier
                    ? 'bg-[#00AA13] text-white'
                    : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-emerald-100'
                }`}
              >
                {tier === 'all' ? `Semua (${customers.length})` : tier}
              </button>
            ))}
          </div>

          <div className="relative sm:w-60">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama atau no HP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
            />
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/merchant/empty/customers-empty.png"
              alt="Belum Ada Data Pelanggan"
              className="w-28 h-28 object-contain mx-auto drop-shadow-xs"
            />
            <p className="text-sm font-extrabold text-[#1F1F1F]">Belum Ada Data Pelanggan</p>
            <p className="text-xs text-zinc-500">
              Data pembeli akan otomatis muncul setelah toko menerima pesanan.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filteredCustomers.map((c, idx) => {
              const waHref = getWaLink(c);
              return (
                <div
                  key={c.key}
                  className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] font-black text-xs flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                          {c.name}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                            c.tier === 'VIP'
                              ? 'bg-amber-100 text-amber-800'
                              : c.tier === 'Langganan'
                              ? 'bg-[#E6F7E8] text-[#00AA13]'
                              : 'bg-zinc-100 text-zinc-600'
                          }`}
                        >
                          {c.tier}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        {c.orderCount}x Order • Total Rp {c.totalSpent.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyBroadcast(c)}
                      title="Salin Promo Personal"
                      className="px-2.5 py-2 rounded-xl bg-[#E6F7E8] hover:bg-emerald-100 text-[#00AA13] text-[11px] font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
                    >
                      {copiedKey === c.key ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden sm:inline">Salin</span>
                    </button>

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-[#00AA13] hover:bg-[#009410] text-white text-[11px] font-extrabold inline-flex items-center gap-1 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Kirim WA</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}