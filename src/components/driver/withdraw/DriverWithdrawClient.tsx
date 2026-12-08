'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import AnterinLoader from '@/components/ui/AnterinLoader';
import WithdrawBalanceHeader from './WithdrawBalanceHeader';
import WithdrawForm from './WithdrawForm';
import WithdrawHistoryList, { WithdrawalRecord } from './WithdrawHistoryList';

const MIN_WITHDRAW = 20000;

async function fetchWithdrawSnapshot() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [pRes, dRes, wRes] = await Promise.all([
    supabase.from('profiles').select('full_name, wallet_balance').eq('id', user.id).single(),
    supabase
      .from('drivers')
      .select('bank_name, bank_account_number, bank_account_holder')
      .eq('id', user.id)
      .single(),
    supabase
      .from('wallet_withdrawals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  return {
    userId: user.id,
    balance: Number(pRes.data?.wallet_balance || 0),
    defaultBank: dRes.data?.bank_name || 'DANA',
    defaultAccNumber: dRes.data?.bank_account_number || '',
    defaultAccHolder: dRes.data?.bank_account_holder || pRes.data?.full_name?.toUpperCase() || '',
    history: (wRes.data as WithdrawalRecord[]) || [],
  };
}

export default function DriverWithdrawClient() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [userId, setUserId] = useState('');
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState<WithdrawalRecord[]>([]);

  const [bankName, setBankName] = useState('DANA');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [amount, setAmount] = useState('');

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
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let isMounted = true;

    const initData = async () => {
      const snap = await fetchWithdrawSnapshot();
      if (!isMounted) return;

      if (snap) {
        setUserId(snap.userId);
        setBalance(snap.balance);
        setBankName(snap.defaultBank);
        setAccountNumber(snap.defaultAccNumber);
        setAccountHolder(snap.defaultAccHolder);
        setHistory(snap.history);
      }
      setLoading(false);
    };

    void initData();

    return () => {
      isMounted = false;
    };
  }, []);

  const pendingAmount = history
    .filter((item) => item.status === 'pending')
    .reduce((acc, item) => acc + Number(item.amount || 0), 0);

  const availableBalance = Math.max(0, balance - pendingAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/\D/g, '')) || 0;

    if (numericAmount < MIN_WITHDRAW || numericAmount > availableBalance) return;
    setSubmitting(true);

    try {
      const cleanAccNumber = accountNumber.trim();
      const cleanAccHolder = accountHolder.trim().toUpperCase();

      const [{ data: inserted, error: insertErr }, { error: updateDriverErr }] = await Promise.all([
        supabase
          .from('wallet_withdrawals')
          .insert({
            user_id: userId,
            role: 'driver',
            amount: numericAmount,
            admin_fee: 0,
            net_amount: numericAmount,
            bank_name: bankName,
            account_number: cleanAccNumber,
            account_holder: cleanAccHolder,
            status: 'pending',
          })
          .select()
          .single(),
        supabase
          .from('drivers')
          .update({
            bank_name: bankName,
            bank_account_number: cleanAccNumber,
            bank_account_holder: cleanAccHolder,
          })
          .eq('id', userId),
      ]);

      if (insertErr) throw insertErr;
      if (updateDriverErr) throw updateDriverErr;

      if (inserted) {
        setHistory((prev) => [inserted as WithdrawalRecord, ...prev]);
      }
      setAmount('');

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Pengajuan Tarik Dana Terkirim',
        message: `Permintaan pencairan Rp ${numericAmount.toLocaleString('id-ID')} ke ${bankName} (${cleanAccNumber}) sedang diproses Admin.`,
        confirmText: 'Siap, Ditunggu',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim pengajuan tarik dana.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Pengajuan Gagal',
        message: msg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat data pencairan..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <WithdrawBalanceHeader
        balance={balance}
        pendingAmount={pendingAmount}
        minWithdraw={MIN_WITHDRAW}
      />

      <WithdrawForm
        availableBalance={availableBalance}
        minWithdraw={MIN_WITHDRAW}
        bankName={bankName}
        setBankName={setBankName}
        accountNumber={accountNumber}
        setAccountNumber={setAccountNumber}
        accountHolder={accountHolder}
        setAccountHolder={setAccountHolder}
        amount={amount}
        setAmount={setAmount}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      <WithdrawHistoryList items={history} />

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