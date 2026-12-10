/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  BookOpen,
  Landmark,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Save,
  Loader2,
  CheckCircle2,
  Edit3,
  X,
} from 'lucide-react';

interface LedgerItem {
  id: string;
  type: 'in' | 'out';
  title: string;
  subtitle: string;
  amount: number;
  status: string;
  created_at: string;
}

export default function MerchantFinanceClient() {
  const [loading, setLoading] = useState(true);
  const [merchantId, setMerchantId] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankAccountHolder, setBankAccountHolder] = useState('');
  const [editingBank, setEditingBank] = useState(false);
  const [savingBank, setSavingBank] = useState(false);
  const [bankSaved, setBankSaved] = useState(false);

  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'in' | 'out'>('all');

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
        .select('id, bank_name, bank_account_number, bank_account_holder')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        setMerchantId(mData.id);
        setBankName(mData.bank_name || '');
        setBankAccountNumber(mData.bank_account_number || '');
        setBankAccountHolder(mData.bank_account_holder || '');

        const [ordersRes, wdRes] = await Promise.all([
          supabase
            .from('orders')
            .select('id, subtotal_amount, subtotal, total_price, payment_method, created_at')
            .eq('merchant_id', mData.id)
            .eq('status', 'completed')
            .order('created_at', { ascending: false })
            .limit(40),
          supabase
            .from('merchant_withdrawals')
            .select('id, amount, status, bank_name, created_at')
            .eq('merchant_id', mData.id)
            .order('created_at', { ascending: false })
            .limit(25),
        ]);

        const items: LedgerItem[] = [];

        if (Array.isArray(ordersRes.data)) {
          ordersRes.data.forEach((o: any) => {
            items.push({
              id: `in-${o.id}`,
              type: 'in',
              title: `Penjualan Order #${String(o.id).slice(0, 6).toUpperCase()}`,
              subtitle: `Metode ${String(o.payment_method || 'COD').toUpperCase()}`,
              amount: Number(o.subtotal_amount ?? o.subtotal ?? o.total_price ?? 0),
              status: 'Selesai',
              created_at: o.created_at,
            });
          });
        }

        if (Array.isArray(wdRes.data)) {
          wdRes.data.forEach((w: any) => {
            items.push({
              id: `out-${w.id}`,
              type: 'out',
              title: `Penarikan ke ${w.bank_name || mData.bank_name || 'Rekening'}`,
              subtitle:
                w.status === 'approved' || w.status === 'completed'
                  ? 'Dana Ditransfer'
                  : w.status === 'rejected'
                  ? 'Ditolak'
                  : 'Menunggu Proses',
              amount: Number(w.amount || 0),
              status: w.status || 'pending',
              created_at: w.created_at,
            });
          });
        }

        items.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setLedger(items);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const { totalIn, totalOut } = useMemo(() => {
    let masuk = 0;
    let keluar = 0;
    ledger.forEach((item) => {
      if (item.type === 'in') masuk += item.amount;
      else if (item.status !== 'rejected') keluar += item.amount;
    });
    return { totalIn: masuk, totalOut: keluar };
  }, [ledger]);

  const filteredLedger = useMemo(() => {
    if (filterType === 'all') return ledger;
    return ledger.filter((item) => item.type === filterType);
  }, [ledger, filterType]);

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantId) return;
    setSavingBank(true);

    await supabase
      .from('merchants')
      .update({
        bank_name: bankName.trim(),
        bank_account_number: bankAccountNumber.trim(),
        bank_account_holder: bankAccountHolder.trim(),
      })
      .eq('id', merchantId);

    setSavingBank(false);
    setEditingBank(false);
    setBankSaved(true);
    setTimeout(() => setBankSaved(false), 2500);
  };

  if (loading) return <AnterinLoader fullScreen message="Memuat mutasi dana..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <BookOpen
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
            <BookOpen className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Rekening &amp; Mutasi Dana
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                {ledger.length} Transaksi
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Pantau arus kas masuk, riwayat penarikan, dan rekening pencairan toko
            </p>
          </div>
        </div>

        <Link
          href="/merchant/withdraw"
          className="relative z-10 px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition"
        >
          <Wallet className="w-4 h-4" />
          <span>Tarik Saldo</span>
        </Link>
      </div>

      {/* Ringkasan Arus Kas */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F7E8] text-[#00880F] text-[10px] font-extrabold">
            <ArrowDownLeft className="w-3 h-3 text-[#00AA13]" />
            Dana Masuk
          </span>
          <p className="text-base sm:text-xl font-black text-[#00AA13] tabular-nums truncate">
            Rp {totalIn.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-zinc-500 font-medium">Dari order selesai</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-extrabold">
            <ArrowUpRight className="w-3 h-3 text-amber-600" />
            Total Penarikan
          </span>
          <p className="text-base sm:text-xl font-black text-[#1F1F1F] tabular-nums truncate">
            Rp {totalOut.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-zinc-500 font-medium">Dicairkan ke rekening</p>
        </div>
      </div>

      {/* Kartu Rekening Pencairan */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
                Rekening Pencairan Dana
              </h2>
              <p className="text-[11px] text-zinc-500">
                Tujuan transfer otomatis saat mengajukan tarik saldo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {bankSaved && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7E8] text-[#00AA13] text-[11px] font-extrabold">
                <CheckCircle2 className="w-3 h-3" />
                Tersimpan
              </span>
            )}
            <button
              type="button"
              onClick={() => setEditingBank((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-[#E6F7E8] hover:bg-emerald-100 text-[#00AA13] text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
            >
              {editingBank ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
              <span>{editingBank ? 'Batal' : 'Ubah Rekening'}</span>
            </button>
          </div>
        </div>

        {editingBank ? (
          <form onSubmit={handleSaveBank} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Bank / E-Wallet
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: BCA / BRI / DANA"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Nomor Rekening / HP
              </label>
              <input
                type="text"
                required
                placeholder="Masukkan nomor rekening"
                value={bankAccountNumber}
                onChange={(e) => setBankAccountNumber(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Nama Pemilik Rekening
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Sesuai buku tabungan"
                  value={bankAccountHolder}
                  onChange={(e) => setBankAccountHolder(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
                />
                <button
                  type="submit"
                  disabled={savingBank}
                  className="px-3.5 py-2 rounded-xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {savingBank ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Simpan</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-3.5 rounded-2xl bg-[#E6F7E8]/55 border border-[#00AA13]/20 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-black text-[#1F1F1F]">
                {bankName || 'Belum ada bank terdaftar'}
              </p>
              <p className="text-xs font-mono font-bold text-[#00880F] mt-0.5">
                {bankAccountNumber || 'Klik Ubah Rekening untuk mengisi nomor rekening'}
              </p>
            </div>
            {bankAccountHolder && (
              <span className="text-xs font-bold text-zinc-600">a.n. {bankAccountHolder}</span>
            )}
          </div>
        )}
      </div>

      {/* Daftar Mutasi Dana */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
            Riwayat Mutasi Dana
          </h2>
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'in', label: 'Dana Masuk' },
                { id: 'out', label: 'Penarikan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-[#00AA13] text-white'
                    : 'bg-[#E6F7E8] text-[#00AA13] hover:bg-emerald-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLedger.length === 0 ? (
          <p className="p-10 text-center text-xs text-zinc-500">
            Belum ada catatan mutasi dana pada kategori ini.
          </p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filteredLedger.map((item) => {
              const isIn = item.type === 'in';
              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIn
                          ? 'bg-[#E6F7E8] text-[#00AA13]'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      {isIn ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate">
                        {item.subtitle} •{' '}
                        {new Date(item.created_at).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs sm:text-sm font-black tabular-nums shrink-0 ${
                      isIn ? 'text-[#00AA13]' : 'text-amber-700'
                    }`}
                  >
                    {isIn ? '+' : '-'}Rp {item.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}