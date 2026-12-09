'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  Receipt,
  Store,
  Bike,
  ChevronRight,
  ShoppingBag,
  CalendarClock,
  Banknote,
  QrCode,
} from 'lucide-react';

interface CustomerOrderListItem {
  id: string;
  status: string;
  payment_method?: string | null;
  total_amount: number;
  created_at: string;
  merchants?: {
    store_name?: string;
    logo_url?: string | null;
  } | null;
  drivers?: {
    plate_number?: string;
    profiles?: {
      full_name?: string;
    } | null;
  } | null;
  order_items?: {
    quantity: number;
    products?: {
      name?: string;
    } | null;
  }[];
}

export default function CustomerOrdersListClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [orders, setOrders] = useState<CustomerOrderListItem[]>([]);
  const [tab, setTab] = useState<'active' | 'history'>('active');

  const fetchCustomerOrders = useCallback(async (uid: string, showSpinner = false) => {
    if (showSpinner) setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select(
        '*, merchants(store_name, logo_url), drivers(plate_number, profiles(full_name)), order_items(quantity, products(name))'
      )
      .eq('customer_id', uid)
      .order('created_at', { ascending: false });

    if (data) setOrders(data as CustomerOrderListItem[]);
    if (showSpinner) setLoading(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (!user) {
        router.push('/auth');
        return;
      }

      setUserId(user.id);
      await fetchCustomerOrders(user.id, false);
      if (isMounted) setLoading(false);
    };

    void loadOrders();

    return () => {
      isMounted = false;
    };
  }, [router, fetchCustomerOrders]);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`customer-orders-list-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `customer_id=eq.${userId}`,
        },
        () => {
          void fetchCustomerOrders(userId, false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchCustomerOrders]);

  const activeOrders = orders.filter((o) => !['completed', 'cancelled'].includes(o.status));
  const historyOrders = orders.filter((o) => ['completed', 'cancelled'].includes(o.status));
  const displayed = tab === 'active' ? activeOrders : historyOrders;

  const getBadge = (status: string) => {
    switch (status) {
      case 'pending_merchant':
        return {
          text: 'Menunggu Konfirmasi Resto',
          cls: 'bg-amber-500 text-white shadow-2xs',
        };
      case 'finding_driver':
        return {
          text: 'Mencari Kurir',
          cls: 'bg-sky-50 text-sky-700 border border-sky-200',
        };
      case 'driver_assigned':
        return {
          text: 'Kurir Menuju Resto',
          cls: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
        };
      case 'picked_up':
      case 'delivering':
        return {
          text: 'Pesanan Diantar',
          cls: 'bg-teal-600 text-white shadow-2xs',
        };
      case 'completed':
        return {
          text: 'Selesai',
          cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        };
      case 'cancelled':
        return {
          text: 'Dibatalkan',
          cls: 'bg-rose-50 text-rose-700 border border-rose-200',
        };
      default:
        return {
          text: status,
          cls: 'bg-zinc-100 text-[#1F1F1F]',
        };
    }
  };

  return (
    <div className="min-h-screen bg-anterin-canvas pb-12 animate-page-enter">
      {/* Sticky Header Putih Bersih + Aksen Merah-Hijau */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md text-[#1F1F1F] px-4 py-3.5 border-b border-zinc-200/80 shadow-2xs relative">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Link
            href="/"
            className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-[#FFF5F6] text-[#1F1F1F] hover:text-[#E60023] flex items-center justify-center transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm font-extrabold text-[#1F1F1F]">Pesanan Saya</h1>
            <p className="text-[10px] text-zinc-500">
              Ketuk pesanan untuk lacak kurir &amp; beri ulasan
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* Tab Sedang Berlangsung vs Riwayat */}
        <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-zinc-200/80 shadow-2xs">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              tab === 'active'
                ? 'bg-[#E60023] text-white shadow-xs shadow-[#E60023]/20'
                : 'text-zinc-600 hover:bg-[#FFF5F6] hover:text-[#E60023]'
            }`}
          >
            Sedang Berlangsung ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              tab === 'history'
                ? 'bg-[#2ECC71] text-white shadow-xs shadow-[#2ECC71]/20'
                : 'text-zinc-600 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            Riwayat Selesai ({historyOrders.length})
          </button>
        </div>

        {loading ? (
          <AnterinLoader message="Memuat daftar pesanan..." />
        ) : displayed.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl border border-zinc-200/80 text-center space-y-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF5F6] text-[#E60023] flex items-center justify-center mx-auto">
              <Receipt className="w-6 h-6" />
            </div>
            <p className="text-sm font-extrabold text-[#1F1F1F]">
              {tab === 'active'
                ? 'Tidak ada pesanan yang sedang berjalan'
                : 'Belum ada riwayat pesanan'}
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E60023] hover:bg-[#C4001D] text-white text-xs font-extrabold shadow-sm shadow-[#E60023]/20 transition"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#2ECC71]" /> Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((o) => {
              const badge = getBadge(o.status);
              const isCod = o.payment_method?.toLowerCase() === 'cod';
              const orderDate = new Date(o.created_at);
              const dateLabel = orderDate.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });
              const timeLabel = orderDate.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <Link
                  key={o.id}
                  href={`/orders/${o.id}`}
                  className="block bg-white p-4 rounded-2xl border border-zinc-200/80 hover:border-[#E60023]/40 shadow-2xs hover:shadow-md transition space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Store className="w-4 h-4 text-[#E60023] shrink-0" />
                      <span className="font-extrabold text-sm text-[#1F1F1F] truncate">
                        {o.merchants?.store_name}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0 ${badge.cls}`}
                    >
                      {badge.text}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 line-clamp-1">
                    {o.order_items
                      ?.map((i) => `${i.products?.name || 'Produk'} (${i.quantity}x)`)
                      .join(', ')}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200/75 text-[10px] font-bold text-sky-700">
                      <CalendarClock className="w-3 h-3 text-sky-600" />
                      <span>
                        {dateLabel} • {timeLabel}
                      </span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${
                        isCod
                          ? 'bg-amber-50 border-amber-200/80 text-amber-800'
                          : 'bg-cyan-50 border-cyan-200/80 text-cyan-700'
                      }`}
                    >
                      {isCod ? (
                        <>
                          <Banknote className="w-3 h-3 text-amber-600" /> COD Tunai
                        </>
                      ) : (
                        <>
                          <QrCode className="w-3 h-3 text-cyan-600" /> Non-Tunai
                        </>
                      )}
                    </span>

                    {o.drivers && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-[10px] font-bold text-emerald-800">
                        <Bike className="w-3 h-3 text-emerald-600" />
                        <span>
                          {o.drivers.profiles?.full_name || 'Kurir'} ({o.drivers.plate_number})
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                    <span className="text-xs font-extrabold text-[#E60023]">
                      Rp {o.total_amount.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#1F1F1F] flex items-center gap-0.5">
                      {o.status === 'completed' ? 'Detail & Ulasan' : 'Lacak Pesanan'}
                      <ChevronRight className="w-3.5 h-3.5 text-[#E60023]" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}