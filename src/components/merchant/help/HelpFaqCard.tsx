'use client';

import { useState } from 'react';
import { HelpCircle, ChevronDown, Search } from 'lucide-react';

interface FaqItem {
  id: string;
  category: string;
  badgeClass: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Pesanan',
    badgeClass: 'bg-[#E6F7E8] text-[#00AA13] border-[#00AA13]/25',
    question: 'Bagaimana cara menerima pesanan yang baru masuk?',
    answer:
      'Buka menu Pesanan atau bagian Order Masuk di Beranda, lalu ketuk "Terima & Proses". Sistem otomatis mencarikan kurir terdekat untuk menjemput pesanan ke toko kamu. Jika ingin otomatis menerima tanpa klik manual, aktifkan opsi "Otomatis Terima Pesanan" di menu Profil Toko > Aturan Pesanan.',
  },
  {
    id: 'faq-2',
    category: 'Saldo & Pencairan',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    question: 'Kapan saldo penjualan masuk dan berapa minimal tarik saldo?',
    answer:
      'Pendapatan otomatis masuk ke Saldo Toko segera setelah status pesanan berubah menjadi Selesai (diantar ke pembeli). Kamu dapat menarik saldo kapan saja melalui menu Tarik Saldo dengan minimal penarikan Rp 20.000 bebas biaya admin.',
  },
  {
    id: 'faq-3',
    category: 'Katalog Menu',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    question: 'Bagaimana jika ada bahan menu yang tiba-tiba habis?',
    answer:
      'Masuk ke menu Katalog Menu (Atur Stok), lalu ketuk tombol hijau "Ada" pada kartu menu terkait hingga berubah menjadi "Habis". Pembeli tidak akan bisa memesan menu tersebut sampai kamu mengaktifkannya kembali.',
  },
  {
    id: 'faq-4',
    category: 'Lokasi & Jam Buka',
    badgeClass: 'bg-rose-50 text-[#E60023] border-rose-200',
    question: 'Kenapa kurir kesulitan menemukan titik lokasi toko saya?',
    answer:
      'Pastikan kamu sudah mengunci koordinat GPS saat berada tepat di depan toko melalui menu Profil Toko > Alamat & Titik Jemput GPS, lalu ketuk "Kunci GPS" dan simpan perubahan.',
  },
  {
    id: 'faq-5',
    category: 'Promo Toko',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    question: 'Bagaimana cara membuat kode voucher atau banner promo toko?',
    answer:
      'Buka menu Promo Toko, isi judul promo, kode voucher (misal JUMATHEMAT), nominal diskon (% atau Rp), serta unggah poster desain promo jika ada, lalu klik "Tayangkan Promo Toko".',
  },
];

export default function HelpFaqCard() {
  const [openId, setOpenId] = useState<string | null>('faq-1');
  const [query, setQuery] = useState('');

  const filteredFaqs = FAQ_ITEMS.filter(
    (item) =>
      item.question.toLowerCase().includes(query.toLowerCase()) ||
      item.answer.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
            <p className="text-[11px] text-zinc-500">
              Temukan jawaban cepat seputar pengelolaan toko di ANTERiN
            </p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#00AA13] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari topik bantuan (misal: tarik saldo, kurir, stok habis)..."
          className="w-full pl-10 pr-4 py-2.5 bg-zinc-50/80 border border-zinc-200 rounded-2xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13] focus:ring-2 focus:ring-[#00AA13]/15 focus:bg-white"
        />
      </div>

      <div className="space-y-2">
        {filteredFaqs.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">
            Tidak ada topik FAQ yang cocok dengan kata kunci tersebut.
          </p>
        ) : (
          filteredFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition overflow-hidden ${
                  isOpen
                    ? 'border-[#00AA13]/35 bg-[#E6F7E8]/40'
                    : 'border-zinc-200/80 bg-white hover:bg-zinc-50/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${item.badgeClass}`}
                    >
                      {item.category}
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
                      {item.question}
                    </p>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#00AA13]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-zinc-100">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}