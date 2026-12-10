'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  QrCode,
  Download,
  Printer,
  Copy,
  Check,
  Store,
  ExternalLink,
} from 'lucide-react';

export default function MerchantQrStoreClient() {
  const [loading, setLoading] = useState(true);
  const [merchantId, setMerchantId] = useState('');
  const [storeName, setStoreName] = useState('Mitra ANTERiN');
  const [storeAddress, setStoreAddress] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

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
        .select('id, store_name, name, address')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        setMerchantId(mData.id);
        setStoreName(mData.store_name || mData.name || 'Mitra ANTERiN');
        setStoreAddress(mData.address || '');

        const origin =
          typeof window !== 'undefined' ? window.location.origin : 'https://anterin.app';
        setStoreUrl(`${origin}/merchant/${mData.id}`);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const qrImageUrl = storeUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&color=1F1F1F&bgcolor=FFFFFF&data=${encodeURIComponent(
        storeUrl
      )}`
    : '';

  const handleCopyLink = () => {
    if (!storeUrl) return;
    void navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = async () => {
    if (!qrImageUrl || downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(qrImageUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `QR-Toko-${storeName.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrintPoster = () => {
    window.print();
  };

  if (loading) return <AnterinLoader fullScreen message="Menyiapkan QR toko..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* CSS Khusus Cetak Poster Meja */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #qr-poster-print-area,
          #qr-poster-print-area * {
            visibility: visible !important;
          }
          #qr-poster-print-area {
            position: fixed !important;
            inset: 0 !important;
            margin: auto !important;
            width: 340px !important;
            height: fit-content !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <QrCode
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
            <QrCode className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                QR Toko &amp; Poster Meja
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0">
                Siap Cetak
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Pajang di meja kasir atau bungkus pesanan agar pembeli mudah repeat order
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Kiri: Pratinjau Poster Meja QR */}
        <div className="lg:col-span-6 bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs flex justify-center">
          <div
            id="qr-poster-print-area"
            className="w-full max-w-[320px] rounded-3xl border-2 border-[#00AA13] bg-white overflow-hidden shadow-sm"
          >
            <div className="bg-[#00AA13] px-4 py-3.5 text-center text-white">
              <p className="text-[10px] font-extrabold uppercase tracking-widest opacity-90">
                Pesan Cepat Via ANTERiN
              </p>
              <h2 className="text-base font-black truncate mt-0.5">{storeName}</h2>
            </div>

            <div className="p-5 flex flex-col items-center text-center space-y-3">
              <div className="p-3 rounded-2xl bg-[#E6F7E8]/70 border border-[#00AA13]/25">
                {qrImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrImageUrl}
                    alt={`QR Toko ${storeName}`}
                    className="w-48 h-48 object-contain rounded-xl bg-white"
                  />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-xs text-zinc-400">
                    Memuat QR...
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-xs font-black text-[#1F1F1F]">
                  Scan Kode QR untuk Lihat Menu &amp; Order
                </p>
                {storeAddress && (
                  <p className="text-[11px] text-zinc-500 line-clamp-2">{storeAddress}</p>
                )}
              </div>
            </div>

            <div className="bg-[#E6F7E8] px-4 py-2.5 text-center border-t border-[#00AA13]/20">
              <span className="text-[11px] font-extrabold text-[#00880F]">
                Praktis • Tanpa Antre • Langsung Diantar
              </span>
            </div>
          </div>
        </div>

        {/* Kanan: Aksi Unduh, Cetak & Bagikan Link */}
        <div className="lg:col-span-6 bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#1F1F1F]">
                Tautan Langsung Etalase Toko
              </h2>
              <p className="text-[11px] text-zinc-500">
                Cocok ditaruh di bio WhatsApp Business, Instagram, atau stiker kemasan
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-[#1F1F1F] truncate">
              {storeUrl || '-'}
            </span>
            {merchantId && (
              <Link
                href={`/merchant/${merchantId}`}
                target="_blank"
                className="text-xs font-extrabold text-[#00AA13] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Buka</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="py-3 px-3 rounded-2xl bg-[#E6F7E8] hover:bg-emerald-100 text-[#00AA13] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Link Tersalin' : 'Salin Link'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={downloading}
              className="py-3 px-3 rounded-2xl bg-[#E6F7E8] hover:bg-emerald-100 text-[#00AA13] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? 'Mengunduh...' : 'Unduh PNG'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPoster}
              className="py-3 px-3 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Poster</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}