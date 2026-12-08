'use client';

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Berapa lama proses pencairan saldo ke rekening bank / e-wallet?',
    answer:
      'Pengajuan tarik dana diproses tim keuangan ANTERiN maksimal 1x24 jam kerja. Pastikan nama pemilik rekening sesuai dengan identitas mitra terdaftar.',
  },
  {
    id: 'faq-2',
    question: 'Bagaimana jika penerima paket tidak bisa dihubungi di lokasi?',
    answer:
      'Tunggu maksimal 10 menit di titik pengantaran sambil mencoba menghubungi via telepon dan chat aplikasi. Jika tetap tidak ada respons, foto bukti lokasi lalu laporkan ke Admin sebelum meninggalkan lokasi.',
  },
  {
    id: 'faq-3',
    question: 'Mengapa order masuk sepi di area saya?',
    answer:
      'Pastikan status akun dalam keadaan Online, GPS akurat aktif, dan berada di sekitar titik ramai merchant/restoran pada jam sibuk (11.00–13.30 dan 17.30–20.30 WIB).',
  },
  {
    id: 'faq-4',
    question: 'Dokumen saya ditolak Admin, apa yang harus dilakukan?',
    answer:
      'Buka menu Dokumen, baca alasan penolakan pada kartu berkas terkait, lalu unggah ulang foto dokumen dengan pencahayaan terang dan tulisan terbaca jelas.',
  },
];

export default function SupportFaqSection() {
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div>
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-red-600" />
          Pertanyaan Sering Diajukan (FAQ)
        </h2>
        <p className="text-xs text-zinc-500">Solusi cepat untuk kendala operasional harian</p>
      </div>

      <div className="space-y-2.5">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-zinc-100/70 transition"
              >
                <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-red-600' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs text-zinc-600 leading-relaxed border-t border-zinc-200/60 bg-white">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}