/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ArrowLeft,
  Receipt,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Trash2,
  Save,
  X,
} from 'lucide-react';

interface ExpenseItem {
  id: string;
  title: string;
  category: 'Bahan Baku' | 'Kemasan & Plastik' | 'Gas & Listrik' | 'Operasional Lainnya';
  amount: number;
  note: string;
  created_at: string;
}

export default function MerchantExpensesClient() {
  const [loading, setLoading] = useState(true);
  const [merchantId, setMerchantId] = useState('');
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseItem['category']>('Bahan Baku');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'today' | 'all'>('today');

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

  const closeModal = () => setModal((p) => ({ ...p, isOpen: false }));

  const storageKey = (mId: string) => `anterin_merchant_expenses_${mId}`;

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
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        setMerchantId(mData.id);

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const [ordersRes, expRes] = await Promise.all([
          supabase
            .from('orders')
            .select('subtotal_amount, subtotal, total_price')
            .eq('merchant_id', mData.id)
            .eq('status', 'completed')
            .gte('created_at', startOfDay.toISOString()),
          supabase
            .from('merchant_expenses')
            .select('*')
            .eq('merchant_id', mData.id)
            .order('created_at', { ascending: false })
            .limit(100),
        ]);

        if (Array.isArray(ordersRes.data)) {
          const sumRev = ordersRes.data.reduce(
            (acc: number, o: any) =>
              acc + Number(o.subtotal_amount ?? o.subtotal ?? o.total_price ?? 0),
            0
          );
          setTodayRevenue(sumRev);
        }

        if (!expRes.error && Array.isArray(expRes.data)) {
          setExpenses(
            expRes.data.map((r: any) => ({
              id: String(r.id),
              title: r.title || 'Belanja Modal',
              category: r.category || 'Bahan Baku',
              amount: Number(r.amount || 0),
              note: r.note || '',
              created_at: r.created_at || new Date().toISOString(),
            }))
          );
        } else {
          try {
            const raw = localStorage.getItem(storageKey(mData.id));
            if (raw) setExpenses(JSON.parse(raw));
          } catch {
            // abaikan jika kosong
          }
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistLocal = (mId: string, next: ExpenseItem[]) => {
    try {
      localStorage.setItem(storageKey(mId), JSON.stringify(next));
    } catch {
      // abaikan
    }
  };

  const isSameDay = (isoDate: string) => {
    const d = new Date(isoDate);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };

  const todayExpenseTotal = useMemo(() => {
    return expenses
      .filter((e) => isSameDay(e.created_at))
      .reduce((acc, e) => acc + e.amount, 0);
  }, [expenses]);

  const netProfitToday = todayRevenue - todayExpenseTotal;

  const visibleExpenses = useMemo(() => {
    if (periodFilter === 'all') return expenses;
    return expenses.filter((e) => isSameDay(e.created_at));
  }, [expenses, periodFilter]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount) || 0;
    if (!merchantId || !title.trim() || numericAmount <= 0) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Isi Nominal Belanja',
        message: 'Masukkan nama keperluan dan nominal modal lebih dari Rp 0.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    const newItem: ExpenseItem = {
      id: `exp-${Date.now()}`,
      title: title.trim(),
      category,
      amount: numericAmount,
      note: note.trim(),
      created_at: new Date().toISOString(),
    };

    const { data: inserted } = await supabase
      .from('merchant_expenses')
      .insert({
        merchant_id: merchantId,
        title: newItem.title,
        category: newItem.category,
        amount: newItem.amount,
        note: newItem.note,
      })
      .select('id, created_at')
      .maybeSingle();

    if (inserted?.id) {
      newItem.id = String(inserted.id);
      if (inserted.created_at) newItem.created_at = inserted.created_at;
    }

    const updated = [newItem, ...expenses];
    setExpenses(updated);
    persistLocal(merchantId, updated);

    setTitle('');
    setAmount('');
    setNote('');
    setShowForm(false);
  };

  const confirmDeleteExpense = (item: ExpenseItem) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Catatan Modal?',
      message: `Catatan "${item.title}" senilai Rp ${item.amount.toLocaleString(
        'id-ID'
      )} akan dihapus.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        const updated = expenses.filter((e) => e.id !== item.id);
        setExpenses(updated);
        if (merchantId) persistLocal(merchantId, updated);
        await supabase.from('merchant_expenses').delete().eq('id', item.id);
      },
    });
  };

  if (loading) return <AnterinLoader fullScreen message="Memuat catatan modal..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <Receipt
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
            <Receipt className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Catatan Modal &amp; Bahan Baku
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0">
                Harian
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Catat belanja dapur &amp; kemasan agar laba bersih harian langsung terhitung
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="relative z-10 px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Tutup Form' : 'Catat Belanja'}</span>
        </button>
      </div>

      {/* Ringkasan Laba Bersih Hari Ini */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F7E8] text-[#00880F] text-[10px] font-extrabold">
            <TrendingUp className="w-3 h-3 text-[#00AA13]" />
            Omzet Hari Ini
          </span>
          <p className="text-base sm:text-lg font-black text-[#1F1F1F] tabular-nums">
            Rp {todayRevenue.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-extrabold">
            <TrendingDown className="w-3 h-3 text-amber-600" />
            Modal Hari Ini
          </span>
          <p className="text-base sm:text-lg font-black text-amber-700 tabular-nums">
            Rp {todayExpenseTotal.toLocaleString('id-ID')}
          </p>
        </div>

        <div
          className={`p-4 rounded-3xl border shadow-2xs space-y-1 ${
            netProfitToday >= 0
              ? 'bg-[#E6F7E8]/70 border-[#00AA13]/30'
              : 'bg-rose-50/70 border-rose-200'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
              netProfitToday >= 0
                ? 'bg-[#00AA13] text-white'
                : 'bg-[#E60023] text-white'
            }`}
          >
            <Wallet className="w-3 h-3" />
            Estimasi Laba Bersih
          </span>
          <p
            className={`text-base sm:text-lg font-black tabular-nums ${
              netProfitToday >= 0 ? 'text-[#00880F]' : 'text-[#E60023]'
            }`}
          >
            {netProfitToday < 0 ? '-' : ''}Rp {Math.abs(netProfitToday).toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Form Tambah Belanja Modal */}
      {showForm && (
        <form
          onSubmit={handleAddExpense}
          className="bg-white p-5 rounded-3xl border border-[#00AA13]/30 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-extrabold text-[#1F1F1F]">Catat Pengeluaran Modal Baru</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Keperluan Belanja
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Ayam potong 5 kg + minyak"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseItem['category'])}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#00AA13]"
              >
                <option value="Bahan Baku">Bahan Baku</option>
                <option value="Kemasan & Plastik">Kemasan &amp; Plastik</option>
                <option value="Gas & Listrik">Gas &amp; Listrik</option>
                <option value="Operasional Lainnya">Operasional Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Nominal (Rp)
              </label>
              <input
                type="number"
                required
                min={500}
                step={500}
                placeholder="Contoh: 185000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Pasar pagi / supplier"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Catatan Modal</span>
            </button>
          </div>
        </form>
      )}

      {/* Daftar Riwayat Belanja */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
            Rincian Belanja &amp; Modal ({visibleExpenses.length})
          </h2>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPeriodFilter('today')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                periodFilter === 'today'
                  ? 'bg-[#00AA13] text-white'
                  : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-emerald-100'
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setPeriodFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                periodFilter === 'all'
                  ? 'bg-[#00AA13] text-white'
                  : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-emerald-100'
              }`}
            >
              Semua Riwayat
            </button>
          </div>
        </div>

        {visibleExpenses.length === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/merchant/empty/modal-empty.png"
              alt="Belum Ada Catatan Modal"
              className="w-28 h-28 object-contain mx-auto drop-shadow-xs"
            />
            <p className="text-sm font-extrabold text-[#1F1F1F]">
              Belum Ada Catatan Modal {periodFilter === 'today' ? 'Hari Ini' : ''}
            </p>
            <p className="text-xs text-zinc-500">
              Klik &ldquo;Catat Belanja&rdquo; di atas untuk mencatat pembelian bahan baku atau
              kemasan.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {visibleExpenses.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-[#E6F7E8] text-[#00AA13] text-[10px] font-extrabold">
                      {item.category}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {new Date(item.created_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                    {item.title}
                  </p>
                  {item.note && <p className="text-[11px] text-zinc-500 truncate">{item.note}</p>}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs sm:text-sm font-black text-amber-700 tabular-nums">
                    -Rp {item.amount.toLocaleString('id-ID')}
                  </span>
                  <button
                    type="button"
                    onClick={() => confirmDeleteExpense(item)}
                    title="Hapus Catatan"
                    className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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