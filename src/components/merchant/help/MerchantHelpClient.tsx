'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Headphones,
  MessageCircle,
  Send,
  PhoneCall,
  CheckCircle2,
} from 'lucide-react';
import HelpQuickGuidesCard from './HelpQuickGuidesCard';
import HelpFaqCard from './HelpFaqCard';

export default function MerchantHelpClient() {
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState('Mitra Toko');
  const [topic, setTopic] = useState('Kendala Pesanan / Kurir');
  const [messageText, setMessageText] = useState('');

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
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
        .select('store_name')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (active && mData?.store_name) {
        setStoreName(mData.store_name);
      }
      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleSendReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    setMessageText('');
    setModal({
      isOpen: true,
      variant: 'success',
      title: 'Laporan Kendala Diterima',
      message: `Terima kasih, tim Dukungan Mitra ANTERiN akan segera menindaklanjuti laporan "${topic}" untuk toko ${storeName}.`,
      confirmText: 'Siap, Terima Kasih',
      onConfirm: closeModal,
    });
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat pusat bantuan..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman Identik dengan Card Header Kelola Pesanan */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <Headphones
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Pusat Bantuan Mitra
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                Siaga
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Panduan operasional toko, FAQ &amp; layanan dukungan Mitra Penjual ANTERiN
            </p>
          </div>
        </div>

        <Link
          href="/merchant/chat"
          className="relative z-10 px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Buka Pesan</span>
        </Link>
      </div>

      {/* Pintasan Panduan Cepat */}
      <HelpQuickGuidesCard />

      {/* FAQ Interaktif */}
      <HelpFaqCard />

      {/* Kartu Hubungi Tim Dukungan / Laporkan Kendala */}
      <form
        onSubmit={handleSendReport}
        className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#E60023] flex items-center justify-center shrink-0">
              <PhoneCall className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#1F1F1F]">
                Butuh Bantuan Langsung?
              </h2>
              <p className="text-[11px] text-zinc-500">
                Kirim kendala operasional toko atau hubungi tim support ANTERiN
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7E8] text-[#00AA13] border border-[#00AA13]/25 text-[10px] font-extrabold">
            <CheckCircle2 className="w-3 h-3 text-[#00AA13]" />
            <span>Support Aktif 07.00–22.00</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1">Nama Toko</label>
            <input
              type="text"
              readOnly
              value={storeName}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-zinc-600 bg-zinc-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1">Topik Kendala</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#00AA13]"
            >
              <option value="Kendala Pesanan / Kurir">Kendala Pesanan / Kurir</option>
              <option value="Pencairan Saldo & Rekening">Pencairan Saldo &amp; Rekening</option>
              <option value="Pengaturan Menu & Promo">Pengaturan Menu &amp; Promo</option>
              <option value="Akun & Titik Lokasi Toko">Akun &amp; Titik Lokasi Toko</option>
              <option value="Saran & Masukan Fitur">Saran &amp; Masukan Fitur</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
            Ceritakan Detail Kendala
          </label>
          <textarea
            rows={3}
            required
            placeholder="Tuliskan nomor pesanan (jika ada) atau kendala yang dialami toko kamu..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-5 py-3 bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-sm shadow-[#00AA13]/20 transition cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Kirim ke Tim Dukungan</span>
        </button>
      </form>

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}