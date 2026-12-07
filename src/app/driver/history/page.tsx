'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, History, Loader2, MapPin, Store } from 'lucide-react';

export default function DriverHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const loadHistory = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('orders')
        .select('*, merchants(store_name), profiles(full_name)')
        .eq('driver_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false });

      if (data) setOrders(data);
      setLoading(false);
    };
    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
        <p className="text-xs font-bold text-zinc-500">Memuat riwayat pengantaran...</p>
      </div>
    );
  }

  const totalOngkir = orders.reduce((sum, o) => sum + (o.delivery_fee || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900">Riwayat Pengantaran</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Daftar seluruh pengantaran yang telah kamu selesaikan
          </p>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-2xl">
          <p className="text-[10px] font-bold text-emerald-700 uppercase">Total Ongkir</p>
          <p className="text-sm font-extrabold text-emerald-800">
            Rp {totalOngkir.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-orange-100 text-center space-y-2">
          <History className="w-10 h-10 text-zinc-300 mx-auto" />
          <p className="text-sm font-extrabold text-zinc-800">Belum ada pengantaran selesai</p>
          <p className="text-xs text-zinc-500">
            Ambil orderan di tab Orderan dan selesaikan untuk melihat riwayatmu di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="w-3 h-3" /> Selesai
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    {new Date(o.created_at).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-zinc-900 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-orange-500" />
                  <span>{o.merchants?.store_name}</span>
                  <span className="text-zinc-400 font-normal">→ {o.profiles?.full_name}</span>
                </p>
                <p className="text-xs text-zinc-500 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span>{o.delivery_address}</span>
                </p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <p className="text-[10px] font-bold text-zinc-400 uppercase">Ongkir Diterima</p>
                <p className="text-base font-extrabold text-emerald-600">
                  + Rp {o.delivery_fee.toLocaleString('id-ID')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}