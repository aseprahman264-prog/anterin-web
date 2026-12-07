'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Bell,
  Store,
  Bike,
  ShoppingBag,
  UserCheck,
  UserCog,
  Settings,
  LogOut,
  ChevronDown,
  CheckCheck,
  Clock,
} from 'lucide-react';

export interface AdminNotificationItem {
  id: string;
  type: 'merchant' | 'driver' | 'order';
  title: string;
  description: string;
  createdAt: string;
  timeAgo: string;
  href: string;
}

interface AdminTopActionsProps {
  adminName: string;
  adminEmail: string;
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

export default function AdminTopActions({
  adminName,
  adminEmail,
  onLogout,
}: AdminTopActionsProps) {
  const channelId = useId();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('anterin_admin_read_notifs');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [loadingNotif, setLoadingNotif] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);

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
    let isMounted = true;

    const loadNotifications = async () => {
      try {
        const [merchantsRes, driversRes, ordersRes] = await Promise.all([
          supabase
            .from('merchants')
            .select('id, store_name, name, is_verified, status, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
          supabase
            .from('drivers')
            .select('id, full_name, name, is_verified, status, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
          supabase
            .from('orders')
            .select('id, status, total_amount, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

        if (!isMounted) return;

        const nowMs = Date.now();
        const fallbackIso = new Date(nowMs).toISOString();
        const items: AdminNotificationItem[] = [];

        if (merchantsRes.data) {
          merchantsRes.data.forEach((m) => {
            const isPending = m.is_verified === false || m.status === 'pending';
            if (isPending) {
              const createdAt = m.created_at || fallbackIso;
              items.push({
                id: `merchant-${m.id}`,
                type: 'merchant',
                title: 'Pendaftar Penjual Baru',
                description: `${m.store_name || m.name || 'Mitra Toko'} menunggu verifikasi admin.`,
                createdAt,
                timeAgo: computeTimeAgo(createdAt, nowMs),
                href: '/admin/merchants',
              });
            }
          });
        }

        if (driversRes.data) {
          driversRes.data.forEach((d) => {
            const isPending = d.is_verified === false || d.status === 'pending';
            if (isPending) {
              const createdAt = d.created_at || fallbackIso;
              items.push({
                id: `driver-${d.id}`,
                type: 'driver',
                title: 'Pendaftar Kurir Baru',
                description: `${d.full_name || d.name || 'Mitra Kurir'} mendaftar dan menunggu persetujuan.`,
                createdAt,
                timeAgo: computeTimeAgo(createdAt, nowMs),
                href: '/admin/drivers',
              });
            }
          });
        }

        if (ordersRes.data) {
          ordersRes.data.forEach((o) => {
            if (o.status === 'pending' || o.status === 'preparing' || o.status === 'processing') {
              const createdAt = o.created_at || fallbackIso;
              items.push({
                id: `order-${o.id}`,
                type: 'order',
                title: 'Pesanan Baru Aktif',
                description: `Order #${String(o.id).slice(0, 8).toUpperCase()} (${o.status}) • Rp ${Number(
                  o.total_amount || 0
                ).toLocaleString('id-ID')}`,
                createdAt,
                timeAgo: computeTimeAgo(createdAt, nowMs),
                href: '/admin/orders',
              });
            }
          });
        }

        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNotifications(items.slice(0, 10));
      } catch {
        // Tetap aman jika tabel belum terisi
      } finally {
        if (isMounted) {
          setLoadingNotif(false);
        }
      }
    };

    void loadNotifications();

    const interval = setInterval(() => {
      void loadNotifications();
    }, 30000);

    const channel = supabase
      .channel(`admin-top-notifications-${channelId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'merchants' }, () => {
        void loadNotifications();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'drivers' }, () => {
        void loadNotifications();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => {
        void loadNotifications();
      })
      .subscribe();

    return () => {
      isMounted = false;
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [channelId]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAsRead = (id: string) => {
    if (readIds.includes(id)) return;
    const updated = [...readIds, id];
    setReadIds(updated);
    try {
      window.localStorage.setItem('anterin_admin_read_notifs', JSON.stringify(updated));
    } catch {
      // Abaikan
    }
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(allIds);
    try {
      window.localStorage.setItem('anterin_admin_read_notifs', JSON.stringify(allIds));
    } catch {
      // Abaikan
    }
  };

  const getInitials = (name: string) => {
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'AD'
    );
  };

  return (
    <div ref={containerRef} className="flex items-center gap-2 sm:gap-3 relative">
      {/* TOMBOL LONCENG NOTIFIKASI */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setNotifOpen(!notifOpen);
            setProfileOpen(false);
          }}
          title="Notifikasi Aktivitas"
          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition cursor-pointer ${
            notifOpen
              ? 'bg-[#E60023] text-white border-[#E60023] shadow-md shadow-[#E60023]/20'
              : 'bg-white text-zinc-700 border-zinc-200/90 hover:bg-zinc-50 hover:text-[#1F1F1F]'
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
            <div className="px-4 py-3 border-b border-zinc-100 bg-gradient-to-r from-[#FFF5F6] via-white to-emerald-50/40 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold text-[#1F1F1F] uppercase tracking-wide">
                  Notifikasi & Pendaftaran
                </h3>
                <p className="text-[11px] text-zinc-500">
                  {unreadCount > 0
                    ? `${unreadCount} aktivitas baru belum dibaca`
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
              {loadingNotif ? (
                <div className="py-8 text-center text-xs text-zinc-400 font-semibold">
                  Memeriksa aktivitas terbaru...
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-1.5">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto">
                    <Bell className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#1F1F1F]">Belum ada notifikasi baru</p>
                  <p className="text-[11px] text-zinc-500">
                    Pendaftaran penjual, kurir, atau pesanan baru akan otomatis muncul di sini.
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const isUnread = !readIds.includes(item.id);
                  const Icon =
                    item.type === 'merchant'
                      ? Store
                      : item.type === 'driver'
                      ? Bike
                      : ShoppingBag;
                  const iconBadgeStyle =
                    item.type === 'merchant'
                      ? 'bg-[#E60023]/10 text-[#E60023]'
                      : item.type === 'driver'
                      ? 'bg-[#2ECC71]/15 text-[#2ECC71]'
                      : 'bg-[#1F1F1F] text-white';

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        markAsRead(item.id);
                        setNotifOpen(false);
                      }}
                      className={`flex items-start gap-3 px-4 py-3 transition hover:bg-zinc-50 ${
                        isUnread ? 'bg-[#FFF5F6]/45' : 'bg-white'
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
                            <span className="w-2 h-2 rounded-full bg-[#E60023] shrink-0" />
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
                href="/admin/merchants"
                onClick={() => setNotifOpen(false)}
                className="text-[#E60023] hover:underline"
              >
                Cek Penjual →
              </Link>
              <Link
                href="/admin/drivers"
                onClick={() => setNotifOpen(false)}
                className="text-[#2ECC71] hover:underline"
              >
                Cek Kurir →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* PROFIL ADMIN DROPDOWN */}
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
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1F1F1F] text-white font-extrabold text-xs flex items-center justify-center shrink-0 relative">
            {getInitials(adminName)}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#2ECC71] border-2 border-white" />
          </div>

          <div className="hidden sm:block text-left leading-tight max-w-[130px]">
            <p className="text-xs font-extrabold text-[#1F1F1F] truncate">{adminName}</p>
            <p className="text-[10px] font-bold text-[#2ECC71] truncate">Administrator</p>
          </div>

          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
              profileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* DROPDOWN MENU PROFIL */}
        {profileOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-zinc-200 shadow-2xl z-50 overflow-hidden">
            <div className="p-4 bg-gradient-to-br from-[#1F1F1F] to-zinc-800 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E60023] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-md">
                  {getInitials(adminName)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white truncate">{adminName}</p>
                  <p className="text-[11px] text-zinc-300 truncate">{adminEmail}</p>
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#2ECC71]/20 text-[#2ECC71] text-[10px] font-bold">
                    <UserCheck className="w-3 h-3" />
                    Sesi Aktif
                  </span>
                </div>
              </div>
            </div>

            <div className="p-1.5 space-y-0.5">
              <Link
                href="/admin/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-[#1F1F1F] transition"
              >
                <UserCog className="w-4 h-4 text-[#E60023]" />
                <span>Profil Admin</span>
              </Link>

              <Link
                href="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-[#1F1F1F] transition"
              >
                <Settings className="w-4 h-4 text-zinc-500" />
                <span>Pengaturan Aplikasi</span>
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