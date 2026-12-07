'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Users,
  Search,
  Phone,
  ShoppingBag,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Calendar,
  Eye,
  X,
} from 'lucide-react';

type ActivityFilter = 'all' | 'active' | 'new';

interface CustomerOrderSummary {
  id: string;
  status: string;
  total_amount: number | null;
  delivery_address: string | null;
  created_at: string;
  merchants:
    | { store_name: string | null }
    | { store_name: string | null }[]
    | null;
}

interface CustomerItem {
  id: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  totalOrders: number;
  completedOrders: number;
  totalSpent: number;
  lastAddress: string | null;
  recentOrders: CustomerOrderSummary[];
}

export default function AdminCustomersClient() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [filterMode, setFilterMode] = useState<ActivityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);

  const loadCustomersData = async (): Promise<CustomerItem[]> => {
    const [profilesRes, merchantsRes, driversRes, adminsRes, ordersRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, phone, created_at')
        .order('created_at', { ascending: false }),
      supabase.from('merchants').select('id'),
      supabase.from('drivers').select('id'),
      supabase.from('admins').select('id'),
      supabase
        .from('orders')
        .select('id, user_id, status, total_amount, delivery_address, created_at, merchants(store_name)')
        .order('created_at', { ascending: false }),
    ]);

    const nonCustomerIds = new Set<string>([
      ...(merchantsRes.data?.map((m) => m.id) || []),
      ...(driversRes.data?.map((d) => d.id) || []),
      ...(adminsRes.data?.map((a) => a.id) || []),
    ]);

    const allOrders = (ordersRes.data || []) as unknown as Array<
      CustomerOrderSummary & { user_id: string | null }
    >;

    const rawProfiles = (profilesRes.data || []).filter((p) => !nonCustomerIds.has(p.id));

    return rawProfiles.map((p) => {
      const userOrders = allOrders.filter((o) => o.user_id === p.id);
      const completed = userOrders.filter((o) => o.status === 'completed');
      const totalSpent = completed.reduce((sum, o) => sum + (o.total_amount || 0), 0);
      const latestWithAddress = userOrders.find((o) => Boolean(o.delivery_address));

      return {
        id: p.id,
        full_name: p.full_name,
        phone: p.phone,
        created_at: p.created_at,
        totalOrders: userOrders.length,
        completedOrders: completed.length,
        totalSpent,
        lastAddress: latestWithAddress?.delivery_address || null,
        recentOrders: userOrders.slice(0, 5),
      };
    });
  };

  useEffect(() => {
    let isMounted = true;

    loadCustomersData().then((data) => {
      if (!isMounted) return;
      setCustomers(data);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleManualRefresh = async () => {
    setLoading(true);
    const data = await loadCustomersData();
    setCustomers(data);
    setLoading(false);
  };

  const formatWhatsAppLink = (phone?: string | null) => {
    if (!phone) return '#';
    const cleaned = phone.replace(/\D/g, '');
    const normalized = cleaned.startsWith('0') ? '62' + cleaned.slice(1) : cleaned;
    return `https://wa.me/${normalized}`;
  };

  const getStoreName = (merchants: CustomerOrderSummary['merchants']) => {
    if (!merchants) return 'Toko';
    if (Array.isArray(merchants)) return merchants[0]?.store_name || 'Toko';
    return merchants.store_name || 'Toko';
  };

  const filteredCustomers = customers.filter((c) => {
    const matchFilter =
      filterMode === 'active'
        ? c.totalOrders > 0
        : filterMode === 'new'
        ? c.totalOrders === 0
        : true;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      c.full_name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.lastAddress?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const activeBuyerCount = customers.filter((c) => c.totalOrders > 0).length;
  const totalCustomerSpend = customers.reduce((sum, c) => sum + c.totalSpent, 0);

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-36 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-36 h-1.5 bg-[#2ECC71]" />

        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
            <Users className="w-3.5 h-3.5 text-[#E60023]" />
            <span>ANTERiN • Database Pelanggan</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Kelola Akun Pelanggan
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Pantau data pembeli, kontak WhatsApp, dan riwayat transaksi pelanggan aplikasi
          </p>
        </div>

        <button
          type="button"
          onClick={handleManualRefresh}
          title="Refresh pelanggan"
          className="p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-[#2ECC71] hover:bg-[#E60023] hover:text-white hover:border-[#E60023] transition cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Ringkasan Statistik Pelanggan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-500">Total Pelanggan</span>
            <span className="w-8 h-8 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-[#1F1F1F]">{customers.length}</p>
          <p className="text-[11px] text-zinc-500 font-semibold mt-0.5">Akun pembeli terdaftar</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-500">Pernah Bertransaksi</span>
            <span className="w-8 h-8 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-[#1F1F1F]">{activeBuyerCount}</p>
          <p className="text-[11px] text-[#2ECC71] font-bold mt-0.5">
            {customers.length - activeBuyerCount} belum pernah order
          </p>
        </div>

        <div className="bg-[#1F1F1F] p-4 sm:p-5 rounded-2xl border border-zinc-800 text-white shadow-sm relative overflow-hidden">
          <div className="absolute bottom-0 inset-x-0 h-1 bg-[#2ECC71]" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-300">Total Belanja Selesai</span>
            <span className="w-8 h-8 rounded-xl bg-[#2ECC71]/20 text-[#2ECC71] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-white">
            Rp {totalCustomerSpend.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#2ECC71] font-semibold mt-0.5">Akumulasi pesanan sukses</p>
        </div>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="bg-white p-3.5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama pelanggan, nomor WhatsApp, atau alamat..."
            className="w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
          {[
            { id: 'all', label: `Semua (${customers.length})` },
            { id: 'active', label: `Pernah Order (${activeBuyerCount})` },
            { id: 'new', label: `Baru (${customers.length - activeBuyerCount})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id as ActivityFilter)}
              className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                filterMode === f.id
                  ? 'bg-[#1F1F1F] text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Pelanggan */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500">Memuat data pelanggan...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-500">
            Tidak ada pelanggan yang sesuai pencarian atau filter.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filteredCustomers.map((c) => (
              <div
                key={c.id}
                className="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-50/80 transition"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#1F1F1F] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    {c.full_name?.charAt(0)?.toUpperCase() || 'P'}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-sm text-[#1F1F1F]">
                        {c.full_name || 'Pelanggan ANTERiN'}
                      </h3>
                      {c.totalOrders > 0 ? (
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#2ECC71]/20 text-[#1F1F1F] border border-[#2ECC71]/40">
                          {c.totalOrders}x Order
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-500">
                          Belum Order
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                      {c.phone ? (
                        <a
                          href={formatWhatsAppLink(c.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2ECC71] font-bold hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5" /> {c.phone}
                        </a>
                      ) : (
                        <span className="text-zinc-400">No. HP belum diisi</span>
                      )}

                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        Gabung{' '}
                        {new Date(c.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {c.lastAddress && (
                      <p className="text-[11px] text-zinc-500 flex items-start gap-1 pt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#E60023] shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{c.lastAddress}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-zinc-100 shrink-0">
                  <div className="text-left md:text-right">
                    <p className="text-xs font-extrabold text-[#1F1F1F]">
                      Rp {c.totalSpent.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-zinc-500">{c.completedOrders} pesanan selesai</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(c)}
                    className="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-[#1F1F1F] text-[#1F1F1F] hover:text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Detail</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Detail Pelanggan & Riwayat Order */}
      {selectedCustomer && (
        <div
          onClick={() => setSelectedCustomer(null)}
          className="fixed inset-0 z-50 bg-[#1F1F1F]/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200"
          >
            <div className="px-5 py-4 bg-[#1F1F1F] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
                  Profil Pelanggan
                </p>
                <h3 className="font-extrabold text-base">
                  {selectedCustomer.full_name || 'Pelanggan ANTERiN'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-xl bg-zinc-800 hover:bg-[#E60023] text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <p className="text-zinc-500">Nomor WhatsApp</p>
                  <p className="font-extrabold text-[#1F1F1F] mt-0.5">
                    {selectedCustomer.phone || '-'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <p className="text-zinc-500">Total Belanja Selesai</p>
                  <p className="font-extrabold text-[#2ECC71] mt-0.5">
                    Rp {selectedCustomer.totalSpent.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[#1F1F1F] mb-2">
                  5 Transaksi Terakhir ({selectedCustomer.totalOrders} total)
                </p>
                {selectedCustomer.recentOrders.length === 0 ? (
                  <p className="text-xs text-zinc-400 bg-zinc-50 p-4 rounded-xl text-center">
                    Pelanggan ini belum memiliki riwayat pesanan.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {selectedCustomer.recentOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#1F1F1F] truncate">
                            {getStoreName(ord.merchants)}
                          </p>
                          <p className="text-[11px] text-zinc-500 truncate">
                            {new Date(ord.created_at).toLocaleDateString('id-ID')} • {ord.status}
                          </p>
                        </div>
                        <span className="font-extrabold text-[#1F1F1F] shrink-0">
                          Rp {(ord.total_amount ?? 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedCustomer.phone && (
                <a
                  href={formatWhatsAppLink(selectedCustomer.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-[#2ECC71] hover:opacity-95 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-4 h-4" /> Hubungi via WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}