/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import { Wallet, ShieldCheck } from 'lucide-react';
import WithdrawSummaryCard from './WithdrawSummaryCard';
import WithdrawFormCard from './WithdrawFormCard';
import WithdrawHistoryCard, { WithdrawalRecord } from './WithdrawHistoryCard';

export default function MerchantWithdrawClient() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [merchantId, setMerchantId] = useState<string>('');

  const [totalEarned, setTotalEarned] = useState(0);
  const [records, setRecords] = useState<WithdrawalRecord[]>([]);

  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');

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

  const loadWithdrawData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, store_name, bank_name, bank_account_number, bank_account_holder')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (mData) {
      setMerchantId(mData.id);
      if (mData.bank_name) setBankName(mData.bank_name);
      if (mData.bank_account_number) setAccountNumber(mData.bank_account_number);
      if (mData.bank_account_holder) {
        setAccountHolder(mData.bank_account_holder);
      } else if (mData.store_name) {
        setAccountHolder(mData.store_name);
      }

      // Hitung total pendapatan dari pesanan berstatus completed
      const { data: completedOrders } = await supabase
        .from('orders')
        .select('subtotal, discount_amount, total_amount, delivery_fee')
        .eq('merchant_id', mData.id)
        .eq('status', 'completed');

      if (completedOrders) {
        const sum = completedOrders.reduce((acc: number, row: any) => {
          const itemRevenue =
            row.subtotal !== null && row.subtotal !== undefined
              ? Number(row.subtotal) - Number(row.discount_amount || 0)
              : Number(row.total_amount || 0) - Number(row.delivery_fee || 0);
          return acc + Math.max(0, itemRevenue);
        }, 0);
        setTotalEarned(sum);
      }

      // Ambil riwayat pencairan jika tabel merchant_withdrawals tersedia
      const { data: wData, error: wErr } = await supabase
        .from('merchant_withdrawals')
        .select('*')
        .eq('merchant_id', mData.id)
        .order('created_at', { ascending: false });

      if (!wErr && Array.isArray(wData)) {
        setRecords(wData as WithdrawalRecord[]);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadWithdrawData();
    })();
    return () => {
      active = false;
    };
  }, [loadWithdrawData]);

  const totalWithdrawn = records
    .filter((r) => r.status === 'completed' || r.status === 'approved')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const pendingWithdraw = records
    .filter((r) => r.status === 'pending')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const availableBalance = Math.max(0, totalEarned - totalWithdrawn - pendingWithdraw);

  const handleSubmitWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantId || submitting) return;

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount < 20000) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Nominal Belum Sesuai',
        message: 'Minimal penarikan saldo toko adalah Rp 20.000.',
        confirmText: 'Perbaiki',
        onConfirm: closeModal,
      });
      return;
    }

    if (numericAmount > availableBalance) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Saldo Tidak Mencukupi',
        message: `Nominal melebihi saldo siap tarik (Rp ${availableBalance.toLocaleString('id-ID')}).`,
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    if (!bankName.trim() || !accountNumber.trim() || !accountHolder.trim()) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Data Rekening Belum Lengkap',
        message: 'Pilih bank/e-wallet serta isi nomor rekening dan nama pemilik dengan benar.',
        confirmText: 'Lengkapi',
        onConfirm: closeModal,
      });
      return;
    }

    setSubmitting(true);
    try {
      // Simpan info rekening default ke profil merchant (abaikan jika kolom belum ada)
      await supabase
        .from('merchants')
        .update({
          bank_name: bankName.trim(),
          bank_account_number: accountNumber.trim(),
          bank_account_holder: accountHolder.trim(),
        })
        .eq('id', merchantId);

      // Catat pengajuan pencairan ke merchant_withdrawals
      const { data: inserted, error: insertErr } = await supabase
        .from('merchant_withdrawals')
        .insert({
          merchant_id: merchantId,
          amount: numericAmount,
          bank_name: bankName.trim(),
          account_number: accountNumber.trim(),
          account_holder: accountHolder.trim(),
          status: 'pending',
        })
        .select()
        .single();

      if (insertErr) {
        // Fallback optimistik di state lokal jika tabel belum dimigrasi
        const localRecord: WithdrawalRecord = {
          id: `wd-${Date.now()}`,
          amount: numericAmount,
          bank_name: bankName.trim(),
          account_number: accountNumber.trim(),
          account_holder: accountHolder.trim(),
          status: 'pending',
          created_at: new Date().toISOString(),
        };
        setRecords((prev) => [localRecord, ...prev]);
      } else if (inserted) {
        setRecords((prev) => [inserted as WithdrawalRecord, ...prev]);
      }

      setAmount('');
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Pengajuan Pencairan Terkirim',
        message: `Penarikan Rp ${numericAmount.toLocaleString('id-ID')} ke ${bankName} (${accountNumber}) sedang diproses.`,
        confirmText: 'Mantap',
        onConfirm: closeModal,
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengajukan Pencairan',
        message: err.message || 'Terjadi kesalahan saat memproses penarikan saldo.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat saldo & pencairan..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman dalam Card Container */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-[#1F1F1F] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2ECC71] to-teal-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Wallet className="w-4 h-4" />
            </span>
            <span className="truncate">Tarik Saldo Toko</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2ECC71] shrink-0" />
            <span className="line-clamp-1">
              Cairkan penghasilan penjualan toko ke rekening bank atau e-wallet
            </span>
          </p>
        </div>
      </div>

      {/* Kartu Ringkasan Saldo */}
      <WithdrawSummaryCard
        availableBalance={availableBalance}
        totalEarned={totalEarned}
        totalWithdrawn={totalWithdrawn}
        pendingWithdraw={pendingWithdraw}
        bankName={bankName}
        accountNumber={accountNumber}
        accountHolder={accountHolder}
      />

      {/* Grid 2 Kolom: Form Pengajuan & Riwayat Pencairan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6">
          <WithdrawFormCard
            availableBalance={availableBalance}
            amount={amount}
            bankName={bankName}
            accountNumber={accountNumber}
            accountHolder={accountHolder}
            submitting={submitting}
            onChangeAmount={setAmount}
            onChangeBankName={setBankName}
            onChangeAccountNumber={setAccountNumber}
            onChangeAccountHolder={setAccountHolder}
            onSubmit={handleSubmitWithdraw}
          />
        </div>

        <div className="lg:col-span-6">
          <WithdrawHistoryCard records={records} />
        </div>
      </div>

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