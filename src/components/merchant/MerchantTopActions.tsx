'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Bell,
  ShoppingBag,
  Bike,
  CheckCircle2,
  Store,
  SlidersHorizontal,
  Package,
  LogOut,
  ChevronDown,
  CheckCheck,
  Clock,
  UserCheck,
} from 'lucide-react';

export interface MerchantNotificationItem {
  id: string;
  type: 'new_order' | 'driver' | 'completed';
  title: string;
  description: string;
  createdAt: string;
  timeAgo: string;
  href: string;
}

interface MerchantTopActionsProps {
  merchantId: string;
  storeName?: string | null;
  logoUrl?: string | null;
  isOpen?: boolean;
  onLogout: () => void;
}

function computeTimeAgo(isoDate: string, nowMs: number): string {
  const diffMs = nowMs - new Date(isoDate).getTime();
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `${diffMins} mnt lalu`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} hari lalu`;
}

export default function MerchantTopActions({
  merchantId,
  storeName,
  logoUrl,
  isOpen = true,
  onLogout,
}: MerchantTopActionsProps) {
  const channelId = useId();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<MerchantNotificationItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('anterin_merchant_read_notifs');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [loadingNotif, setLoadingNotif] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const displayStoreName = (storeName || '').trim() || 'Toko Mitra';
  const isFetchingNotif = Boolean(merchantId) && loadingNotif;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!merchantId) return;

    let isMounted = true;

    const loadNotifications = async () => {
      try {
        const { data: ordersData } = await supabase
          .from('orders')
          .select('id, status, subtotal_amount, subtotal, total_amount, created_at, profiles(full_name)')
          .eq('merchant_id', merchantId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (!isMounted) return;

        const nowMs = Date.now();
        const fallbackIso = new Date(nowMs).toISOString();
        const items: MerchantNotificationItem[] = [];

        if (ordersData) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ordersData.forEach((o: any) => {
            const createdAt = o.created_at || fallbackIso;
            const amount = Number(o.subtotal_amount ?? o.subtotal ?? o.total_amount ?? 0);
            const buyerName = o.profiles?.full_name || 'Pelanggan';
            const shortCode = String(o.id).slice(0, 8).toUpperCase();

            if (o.status === 'pending_merchant') {
              items.push({
                id: `order-new-${o.id}`,
                type: 'new_order',
                title: 'Pesanan Baru Masuk!',
                description: `${buyerName} memesan (#${shortCode}) • Rp ${amount.toLocaleString('id-ID')}`,
                createdAt,
                timeAgo: computeTimeAgo(createdAt, nowMs),
                href: '/merchant/orders',
              });
            } else if (['finding_driver', 'driver_assigned', 'picked_up', 'delivering'].includes(o.status)) {
              items.push({
                id: `order-track-${o.id}-${o.status}`,
                type: 'driver',
                title: 'Pengantaran Aktif',
                description: `Order #${shortCode} (${buyerName}) sedang diproses kurir.`,
                createdAt,
                timeAgo: computeTimeAgo(createdAt, nowMs),
                href: '/merchant/orders',
              });
            } else if (o.status === 'completed') {
              items.push({
                id: `order-done-${o.id}`,
                type: 'completed',
                title: 'Pesanan Selesai',
                description: `Order #${shortCode} selesai • +Rp ${amount.toLocaleString('id-ID')}`,
                createdAt,
                timeAgo: computeTimeAgo(createdAt, nowMs),
                href: '/merchant/orders',
              });
            }
          });
        }

        setNotifications(items.slice(0, 10));
      } catch {
        // Tetap aman jika tabel belum terisi
      } finally {
        if (isMounted) setLoadingNotif(false);
      }
    };

    void loadNotifications();

    const interval = setInterval(() => {
      void loadNotifications();
    }, 30000);

    const channel = supabase
      .channel(`merchant-top-notifs-${merchantId}-${channelId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchantId}`,
        },
        () => {
          void loadNotifications();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [merchantId, channelId]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAsRead = (id: string) => {
    if (readIds.includes(id)) return;
    const updated = [...readIds, id];
    setReadIds(updated);
    try {
      window.localStorage.setItem('anterin_merchant_read_notifs', JSON.stringify(updated));
    } catch {
      // Abaikan
    }
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(allIds);
    try {
      window.localStorage.setItem('anterin_merchant_read_notifs', JSON.stringify(allIds));
    } catch {
      // Abaikan
    }
  };

  const getInitials = (name?: string | null) => {
    const safeName = String(name || '').trim();
    if (!safeName) return 'TK';
    return (
      safeName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'TK'
    );
  };

  return (
    <div ref={containerRef} className="flex items-center gap-2 sm:gap-3 relative">
      {/* TOMBOL LONCENG NOTIFIKASI PESANAN */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setNotifOpen(!notifOpen);
            setProfileOpen(false);
          }}
          title="Notifikasi Pesanan Toko"
          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition cursor-pointer ${
            notifOpen
              ? 'bg-[#2ECC71] text-white border-[#2ECC71] shadow-md shadow-[#2ECC71]/25'
              : 'bg-white text-zinc-700 border-zinc-200/90 hover:bg-emerald-50/50 hover:text-[#1F1F1F]'
          }`}
        >
          <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E60023] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-xs">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* DROPDOWN PANEL NOTIFIKASI */}
        {notifOpen && (
          <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-2 sm:w-96 bg-white rounded-2xl border border-zinc-200 shadow-2xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-100 bg-gradient-to-r from-emerald-50/60 via-white to-[#FFF5F6]/50 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold text-[#1F1F1F] uppercase tracking-wide">
                  Notifikasi Pesanan Toko
                </h3>
                <p className="text-[11px] text-zinc-500">
                  {unreadCount > 0
                    ? `${unreadCount} aktivitas pesanan belum dibaca`
                    : 'Semua notifikasi sudah terbaca'}
                </p>
              </div>
              {notifications.length > 0 && unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2ECC71] hover:underline cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Tandai dibaca</span>
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100">
              {isFetchingNotif ? (
                <div className="py-8 text-center text-xs text-zinc-400 font-semibold">
                  Memeriksa pesanan terbaru...
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-1.5">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto">
                    <Bell className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#1F1F1F]">Belum ada notifikasi pesanan</p>
                  <p className="text-[11px] text-zinc-500">
                    Pesanan masuk dan status pengantaran kurir akan muncul otomatis di sini.
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const isUnread = !readIds.includes(item.id);
                  const Icon =
                    item.type === 'new_order'
                      ? ShoppingBag
                      : item.type === 'driver'
                      ? Bike
                      : CheckCircle2;
                  const iconBadgeStyle =
                    item.type === 'new_order'
                      ? 'bg-[#E60023]/10 text-[#E60023]'
                      : item.type === 'driver'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-[#2ECC71]/15 text-[#2ECC71]';

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        markAsRead(item.id);
                        setNotifOpen(false);
                      }}
                      className={`flex items-start gap-3 px-4 py-3 transition hover:bg-zinc-50 ${
                        isUnread ? 'bg-emerald-50/40' : 'bg-white'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconBadgeStyle}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                            {item.title}
                          </p>
                          {isUnread && (
                            <span className="w-2 h-2 rounded-full bg-[#2ECC71] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-600 line-clamp-2 mt-0.5 leading-snug">
                          {item.description}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400 mt-1">
                          <Clock className="w-3 h-3" />
                          <span>{item.timeAgo}</span>
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between text-[11px] font-bold">
              <Link
                href="/merchant/orders"
                onClick={() => setNotifOpen(false)}
                className="text-[#2ECC71] hover:underline"
              >
                Kelola Pesanan →
              </Link>
              <Link
                href="/merchant/products"
                onClick={() => setNotifOpen(false)}
                className="text-[#E60023] hover:underline"
              >
                Cek Katalog →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* PROFIL TOKO DROPDOWN */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setProfileOpen(!profileOpen);
            setNotifOpen(false);
          }}
          className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border transition cursor-pointer ${
            profileOpen
              ? 'bg-zinc-100 border-zinc-300'
              : 'bg-white border-zinc-200/90 hover:bg-zinc-50'
          }`}
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1F1F1F] text-white font-extrabold text-xs flex items-center justify-center shrink-0 relative overflow-visible">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={displayStoreName}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <span>{getInitials(displayStoreName)}</span>
            )}
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                isOpen ? 'bg-[#2ECC71]' : 'bg-rose-500'
              }`}
            />
          </div>

          <div className="hidden sm:block text-left leading-tight max-w-[140px]">
            <p className="text-xs font-extrabold text-[#1F1F1F] truncate">{displayStoreName}</p>
            <p className="text-[10px] font-bold text-[#2ECC71] truncate">Mitra Penjual</p>
          </div>

          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
              profileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* DROPDOWN MENU PROFIL TOKO */}
        {profileOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-zinc-200 shadow-2xl z-50 overflow-hidden">
            <div className="p-4 bg-gradient-to-br from-[#1F1F1F] to-zinc-800 text-white">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={displayStoreName}
                    className="w-10 h-10 rounded-xl object-cover bg-white shrink-0 shadow-md"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#2ECC71] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-md">
                    {getInitials(displayStoreName)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white truncate">{displayStoreName}</p>
                  <p className="text-[11px] text-zinc-300 truncate">Mitra Penjual ANTERiN</p>
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#2ECC71]/20 text-[#2ECC71] text-[10px] font-bold">
                    <UserCheck className="w-3 h-3" />
                    Sesi Aktif
                  </span>
                </div>
              </div>
            </div>

            <div className="p-1.5 space-y-0.5">
              <Link
                href="/merchant/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-[#1F1F1F] transition"
              >
                <Store className="w-4 h-4 text-[#2ECC71]" />
                <span>Profil Toko</span>
              </Link>

              <Link
                href="/merchant/products"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-[#1F1F1F] transition"
              >
                <Package className="w-4 h-4 text-sky-600" />
                <span>Katalog Menu</span>
              </Link>

              <Link
                href="/merchant/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-[#1F1F1F] transition"
              >
                <SlidersHorizontal className="w-4 h-4 text-violet-600" />
                <span>Pengaturan Toko</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#E60023] hover:bg-[#E60023]/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Akun</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}