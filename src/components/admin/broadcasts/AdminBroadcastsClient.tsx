'use client';

import { useEffect, useState } from 'react';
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
} from 'lucide-react';

type TargetRole = 'all' | 'customer' | 'driver' | 'merchant';
type PriorityLevel = 'normal' | 'urgent';

interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  target_role: TargetRole;
  priority: PriorityLevel;
  is_active: boolean;
  created_at: string;
}

export default function AdminBroadcastsClient() {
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
        confirmText: 'Mantap',
        onConfirm: closeModal,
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

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-36 h-1.5 bg-[#2ECC71]" />

        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
          <Megaphone className="w-3.5 h-3.5 text-[#E60023]" />
          <span>ANTERiN • Pusat Broadcast &amp; Pengumuman</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
          Broadcast Pengumuman
        </h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Kirim informasi operasional, cuaca lapangan, atau promo langsung ke aplikasi pengguna
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Form Buat Pengumuman Baru */}
        <form
          onSubmit={handlePublish}
          className="lg:col-span-5 bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-4 self-start"
        >
          <h2 className="font-extrabold text-sm text-[#1F1F1F] flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
              <Send className="w-3.5 h-3.5" />
            </span>
            <span>Buat Pengumuman Baru</span>
          </h2>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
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
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                      active
                        ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]'
                        : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#2ECC71]' : 'text-zinc-500'}`} />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
              Tingkat Prioritas
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPriority('normal')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  priority === 'normal'
                    ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200'
                }`}
              >
                Info Normal
              </button>
              <button
                type="button"
                onClick={() => setPriority('urgent')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  priority === 'urgent'
                    ? 'bg-[#E60023] text-white border-[#E60023]'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200'
                }`}
              >
                Penting / Darurat
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
              Judul Pengumuman
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Info Cuaca Hujan / Promo Ongkir Akhir Pekan"
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
              Isi Pesan Broadcast
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis pesan lengkap yang akan tampil di aplikasi..."
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#E60023] hover:opacity-95 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md shadow-[#E60023]/20 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Mengirim...' : 'Terbitkan Pengumuman'}</span>
          </button>
        </form>

        {/* Riwayat Broadcast */}
        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="bg-white p-8 rounded-2xl border border-zinc-200 text-center text-sm text-zinc-500">
              Memuat riwayat pengumuman...
            </div>
          ) : announcements.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-zinc-200 text-center text-sm text-zinc-500">
              Belum ada pengumuman yang diterbitkan.
            </div>
          ) : (
            announcements.map((item) => {
              const roleInfo = roleBadge[item.target_role] || roleBadge.all;
              const RoleIcon = roleInfo.icon;

              return (
                <div
                  key={item.id}
                  className={`bg-white p-4 sm:p-5 rounded-2xl border shadow-xs transition ${
                    item.is_active ? 'border-zinc-200' : 'border-zinc-200/60 opacity-65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.priority === 'urgent' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#E60023] text-white">
                            <AlertTriangle className="w-3 h-3" /> Penting
                          </span>
                        ) : (
                          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#2ECC71]/20 text-[#1F1F1F]">
                            Info
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-100 text-[#1F1F1F]">
                          <RoleIcon className="w-3 h-3 text-[#E60023]" />
                          {roleInfo.label}
                        </span>

                        {item.is_active ? (
                          <span className="text-[10px] font-extrabold text-[#2ECC71] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Tayang
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-1">
                            <EyeOff className="w-3 h-3" /> Disembunyikan
                          </span>
                        )}
                      </div>

                      <h3 className="font-extrabold text-sm text-[#1F1F1F]">{item.title}</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
                        {item.message}
                      </p>
                      <p className="text-[11px] text-zinc-400 pt-1">
                        Diterbitkan {new Date(item.created_at).toLocaleString('id-ID')}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(item)}
                        className="px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-[#1F1F1F] text-[#1F1F1F] hover:text-white text-[11px] font-bold transition cursor-pointer"
                      >
                        {item.is_active ? 'Nonaktifkan' : 'Tayangkan'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="p-2 rounded-xl bg-[#E60023]/10 hover:bg-[#E60023] text-[#E60023] hover:text-white transition cursor-pointer"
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
      </div>

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}