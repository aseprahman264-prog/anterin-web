'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Megaphone,
  Send,
  Trash2,
  CheckCircle2,
  EyeOff,
  AlertTriangle,
  Users,
  Bike,
  Store,
  Globe,
  Layers,
  ArrowUpRight,
  ArrowLeft,
  History,
  LucideIcon,
} from 'lucide-react';

type TargetRole = 'all' | 'customer' | 'driver' | 'merchant';
type PriorityLevel = 'normal' | 'urgent';
type BroadcastView = 'create' | 'history';

interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  target_role: TargetRole;
  priority: PriorityLevel;
  is_active: boolean;
  created_at: string;
}

interface BroadcastHubCard {
  key: BroadcastView;
  href: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  cardBg: string;
  border: string;
  shadow: string;
  iconBox: string;
  badgeStyle: string;
  dot: string;
  watermark: string;
  arrow: string;
  desc: string;
}

const BROADCAST_HUB_CARDS: BroadcastHubCard[] = [
  {
    key: 'create',
    href: '/admin/broadcasts?view=create',
    title: 'Buat Broadcast Baru',
    description:
      'Tulis pengumuman operasional, info cuaca lapangan, atau promo langsung ke aplikasi target pengguna.',
    badge: 'Terbitkan Pesan',
    icon: Send,
    cardBg: 'bg-[#CC001F] hover:bg-[#B3001B]',
    border: 'border-[#B3001B]',
    shadow: 'shadow-sm shadow-[#CC001F]/25',
    iconBox: 'bg-white text-[#CC001F] shadow-xs',
    badgeStyle: 'bg-white text-[#AD001A] border-white',
    dot: 'bg-[#CC001F]',
    watermark: 'text-[#A8001A]',
    arrow: 'bg-white text-[#AD001A] group-hover:scale-110',
    desc: 'text-rose-50',
  },
  {
    key: 'history',
    href: '/admin/broadcasts?view=history',
    title: 'Riwayat & Status Tayang',
    description:
      'Kelola pengumuman yang sudah diterbitkan, atur status tayang/sembunyikan, atau hapus pesan lama.',
    badge: 'Arsip Pengumuman',
    icon: History,
    cardBg: 'bg-[#009E19] hover:bg-[#008A15]',
    border: 'border-[#008A15]',
    shadow: 'shadow-sm shadow-[#009E19]/25',
    iconBox: 'bg-white text-[#009E19] shadow-xs',
    badgeStyle: 'bg-white text-[#007D13] border-white',
    dot: 'bg-[#009E19]',
    watermark: 'text-[#008214]',
    arrow: 'bg-white text-[#007D13] group-hover:scale-110',
    desc: 'text-emerald-50',
  },
];

export default function AdminBroadcastsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewParam = searchParams.get('view') as BroadcastView | null;

  const activeModule = BROADCAST_HUB_CARDS.find((card) => card.key === viewParam) || null;

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState<TargetRole>('all');
  const [priority, setPriority] = useState<PriorityLevel>('normal');

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    detailBadge?: string;
    confirmText: string;
    cancelText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadAnnouncements = async (): Promise<AnnouncementItem[]> => {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    return (data as AnnouncementItem[]) || [];
  };

  useEffect(() => {
    let isMounted = true;

    loadAnnouncements().then((data) => {
      if (!isMounted) return;
      setAnnouncements(data);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSubmitting(true);
    const { error } = await supabase.from('announcements').insert({
      title: title.trim(),
      message: message.trim(),
      target_role: targetRole,
      priority,
      is_active: true,
    });

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengirim Pengumuman',
        message:
          error.message ||
          'Pastikan tabel public.announcements sudah dibuat di Supabase SQL Editor.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      const publishedTitle = title.trim();
      setTitle('');
      setMessage('');
      setTargetRole('all');
      setPriority('normal');
      const fresh = await loadAnnouncements();
      setAnnouncements(fresh);

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Pengumuman Terkirim!',
        message: 'Informasi broadcast telah aktif dan langsung dapat dilihat oleh target pengguna.',
        detailBadge: publishedTitle,
        confirmText: 'Lihat Riwayat Tayang',
        cancelText: 'Buat Lagi',
        onConfirm: () => {
          closeModal();
          router.push('/admin/broadcasts?view=history');
        },
      });
    }
    setSubmitting(false);
  };

  const handleToggleActive = async (item: AnnouncementItem) => {
    await supabase
      .from('announcements')
      .update({ is_active: !item.is_active })
      .eq('id', item.id);
    const fresh = await loadAnnouncements();
    setAnnouncements(fresh);
  };

  const handleDelete = (item: AnnouncementItem) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Pengumuman?',
      message: `Pengumuman "${item.title}" akan dihapus secara permanen dari riwayat broadcast.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase.from('announcements').delete().eq('id', item.id);
        const fresh = await loadAnnouncements();
        setAnnouncements(fresh);
      },
    });
  };

  const roleBadge: Record<
    TargetRole,
    { label: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    all: { label: 'Semua Pengguna', icon: Globe },
    customer: { label: 'Pelanggan', icon: Users },
    driver: { label: 'Mitra Kurir', icon: Bike },
    merchant: { label: 'Mitra Penjual', icon: Store },
  };

  if (loading) {
    return null;
  }

  // TAMPILAN SUB-MODUL KETIKA SALAH SATU KARTU HUB DIKLIK
  if (activeModule) {
    const ActiveIcon = activeModule.icon;

    return (
      <div className="space-y-4">
        {/* Header Sub-Modul + Tombol Kembali ke Hub */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
          <ActiveIcon
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-slate-100"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-2xl ${activeModule.cardBg} text-white shadow-sm flex items-center justify-center shrink-0`}
              >
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-rose-50 text-[#CC001F] border-rose-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                  {activeModule.badge}
                </span>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                  {activeModule.title}
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  {activeModule.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push('/admin/broadcasts')}
              className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-[#CC001F] border border-slate-200/90 hover:border-rose-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#CC001F]" />
              <span>Kembali ke Broadcast</span>
            </button>
          </div>
        </div>

        {/* SUB-MODUL 1: BUAT BROADCAST BARU */}
        {activeModule.key === 'create' && (
          <form
            onSubmit={handlePublish}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#CC001F] text-white shadow-2xs flex items-center justify-center shrink-0">
                  <Send className="w-3.5 h-3.5" />
                </span>
                <div>
                  <h2 className="font-extrabold text-sm text-slate-800">
                    Formulir Pengumuman Baru
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tentukan target penerima, tingkat prioritas, dan isi informasi broadcast.
                  </p>
                </div>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-50 text-[#CC001F] border border-rose-200 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                <span>Siaran Langsung</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Target Penerima
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'all', label: 'Semua Pengguna', icon: Globe },
                      { id: 'customer', label: 'Pelanggan', icon: Users },
                      { id: 'driver', label: 'Mitra Kurir', icon: Bike },
                      { id: 'merchant', label: 'Mitra Penjual', icon: Store },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = targetRole === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTargetRole(t.id)}
                        className={`p-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                          active
                            ? 'bg-[#0277BD] text-white border-[#0277BD] shadow-xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-sky-50 hover:text-[#0277BD] hover:border-sky-200'
                        }`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active ? 'text-white' : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Tingkat Prioritas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPriority('normal')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                      priority === 'normal'
                        ? 'bg-[#009E19] text-white border-[#009E19] shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-[#008A15]'
                    }`}
                  >
                    Info Normal
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriority('urgent')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                      priority === 'urgent'
                        ? 'bg-[#CC001F] text-white border-[#CC001F] shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-[#CC001F]'
                    }`}
                  >
                    Penting / Darurat
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                Judul Pengumuman
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Info Cuaca Hujan / Promo Ongkir Akhir Pekan"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                Isi Pesan Broadcast
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis pesan lengkap yang akan tampil di aplikasi..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#CC001F] hover:bg-[#B3001B] disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm shadow-[#CC001F]/25 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Mengirim...' : 'Terbitkan Pengumuman'}</span>
              </button>
            </div>
          </form>
        )}

        {/* SUB-MODUL 2: RIWAYAT & STATUS TAYANG */}
        {activeModule.key === 'history' && (
          <div className="space-y-3">
            {announcements.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200/90 text-center space-y-2.5 shadow-2xs">
                <p className="text-xs font-extrabold text-slate-700">
                  Belum ada pengumuman yang diterbitkan
                </p>
                <p className="text-[11px] text-slate-500">
                  Buat pengumuman pertama Anda untuk menyiarkan info ke pengguna aplikasi.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => router.push('/admin/broadcasts?view=create')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#CC001F] hover:bg-[#B3001B] text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Buat Broadcast Sekarang</span>
                  </button>
                </div>
              </div>
            ) : (
              announcements.map((item) => {
                const roleInfo = roleBadge[item.target_role] || roleBadge.all;
                const RoleIcon = roleInfo.icon;

                return (
                  <div
                    key={item.id}
                    className={`bg-white p-4 sm:p-5 rounded-2xl border shadow-2xs transition ${
                      item.is_active ? 'border-slate-200/90' : 'border-slate-200/60 opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.priority === 'urgent' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#CC001F] text-white">
                              <AlertTriangle className="w-3 h-3" /> Penting
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#008A15] border border-emerald-200">
                              Info
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0277BD] border border-sky-200">
                            <RoleIcon className="w-3 h-3 text-[#0277BD]" />
                            {roleInfo.label}
                          </span>

                          {item.is_active ? (
                            <span className="text-[10px] font-extrabold text-[#008A15] flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-[#009E19]" /> Tayang
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                              <EyeOff className="w-3 h-3" /> Disembunyikan
                            </span>
                          )}
                        </div>

                        <h3 className="font-extrabold text-sm text-slate-800">{item.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                          {item.message}
                        </p>
                        <p className="text-[11px] text-slate-400 pt-1">
                          Diterbitkan {new Date(item.created_at).toLocaleString('id-ID')}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(item)}
                          className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-[#0277BD] text-[#0277BD] hover:text-white border border-sky-200 hover:border-[#0277BD] text-[11px] font-extrabold transition cursor-pointer"
                        >
                          {item.is_active ? 'Nonaktifkan' : 'Tayangkan'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200 hover:border-[#CC001F] transition cursor-pointer"
                          title="Hapus pengumuman"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        <CustomModal
          isOpen={modal.isOpen}
          variant={modal.variant}
          title={modal.title}
          message={modal.message}
          detailBadge={modal.detailBadge}
          confirmText={modal.confirmText}
          cancelText={modal.cancelText}
          onConfirm={modal.onConfirm}
          onClose={closeModal}
        />
      </div>
    );
  }

  // TAMPILAN HUB BROADCAST (DEFAULT SAAT BUKA /admin/broadcasts)
  return (
    <div className="space-y-4">
      {/* HEADER BANNER PUTIH BERSIH */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <Megaphone
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-rose-100"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#CC001F] text-white shadow-sm shadow-[#CC001F]/25 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-rose-50 text-[#CC001F] border-rose-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                ANTERiN • Pusat Broadcast
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Broadcast Pengumuman
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Pilih untuk membuat siaran pengumuman baru atau mengelola riwayat pengumuman yang tayang.
              </p>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold text-slate-700">
            <Layers className="w-3.5 h-3.5 text-[#CC001F]" />
            <span>{announcements.length} Broadcast</span>
          </div>
        </div>
      </div>

      {/* GRID KARTU HUB WARNA SOLID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {BROADCAST_HUB_CARDS.map((item) => {
          const CardIcon = item.icon;
          const badgeText =
            item.key === 'history' ? `${item.badge} (${announcements.length})` : item.badge;

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`group relative overflow-hidden rounded-2xl border ${item.cardBg} ${item.border} ${item.shadow} p-4 transition-all flex items-start justify-between gap-3`}
            >
              <CardIcon
                strokeWidth={1.3}
                className={`pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${item.watermark}`}
              />

              <div className="relative z-10 flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl ${item.iconBox} flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-105`}
                >
                  <CardIcon className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wider mb-1 ${item.badgeStyle}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    {badgeText}
                  </span>

                  <h2 className="text-xs sm:text-sm font-extrabold text-white leading-snug truncate">
                    {item.title}
                  </h2>
                  <p className={`text-[11px] mt-1 leading-relaxed line-clamp-2 ${item.desc}`}>
                    {item.description}
                  </p>
                </div>
              </div>

              <span
                className={`relative z-10 w-6 h-6 rounded-lg shadow-xs ${item.arrow} flex items-center justify-center shrink-0 transition-transform`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}