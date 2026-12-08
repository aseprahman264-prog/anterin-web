'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';

export type SupportCategory = 'order_issue' | 'withdrawal' | 'account_doc' | 'app_bug' | 'other';

export interface NewSupportTicketPayload {
  category: SupportCategory;
  orderCode: string;
  subject: string;
  description: string;
}

interface SupportTicketFormProps {
  submitting: boolean;
  onSubmitTicket: (payload: NewSupportTicketPayload) => Promise<boolean>;
}

const CATEGORIES: { value: SupportCategory; label: string }[] = [
  { value: 'order_issue', label: 'Kendala Order / Pengantaran' },
  { value: 'withdrawal', label: 'Pencairan Saldo & Ongkir' },
  { value: 'account_doc', label: 'Akun & Verifikasi Dokumen' },
  { value: 'app_bug', label: 'Error / Bug Aplikasi' },
  { value: 'other', label: 'Lainnya' },
];

export default function SupportTicketForm({
  submitting,
  onSubmitTicket,
}: SupportTicketFormProps) {
  const [category, setCategory] = useState<SupportCategory>('order_issue');
  const [orderCode, setOrderCode] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const ok = await onSubmitTicket({
      category,
      orderCode: orderCode.trim().toUpperCase(),
      subject: subject.trim(),
      description: description.trim(),
    });

    if (ok) {
      setOrderCode('');
      setSubject('');
      setDescription('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4"
    >
      <div>
        <h2 className="text-base font-black text-zinc-900">Kirim Laporan Kendala</h2>
        <p className="text-xs text-zinc-500">
          Sertakan kode order jika kendala berkaitan dengan pengantaran tertentu
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label className="text-xs font-extrabold text-zinc-700">Kategori Kendala</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SupportCategory)}
            className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-900 focus:outline-none focus:border-red-500 focus:bg-white transition"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-extrabold text-zinc-700">
            Kode Order <span className="text-zinc-400 font-semibold">(Opsional)</span>
          </label>
          <input
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="Contoh: ANT-8921"
            className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-red-500 focus:bg-white transition"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-extrabold text-zinc-700">Judul Singkat Kendala</label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Contoh: Saldo penarikan belum masuk setelah 24 jam"
          className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-red-500 focus:bg-white transition"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-extrabold text-zinc-700">Detail Kronologi</label>
        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan kronologi kendala yang kamu alami secara singkat dan jelas..."
          className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-red-500 focus:bg-white transition resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !subject.trim() || !description.trim()}
        className="w-full py-3 px-4 rounded-2xl bg-[#E12020] hover:bg-red-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-red-600/20 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Mengirim Laporan...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Kirim Tiket Bantuan
          </>
        )}
      </button>
    </form>
  );
}