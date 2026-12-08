'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import AnterinLoader from '@/components/ui/AnterinLoader';
import WalletBalanceCard from './WalletBalanceCard';
import WalletTopupForm from './WalletTopupForm';
import WalletHistorySection, {
  WalletMutationItem,
  WalletTopupItem,
} from './WalletHistorySection';

async function fetchWalletSnapshot() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [settingsRes, profileRes, topupRes, mutRes] = await Promise.all([
    supabase
      .from('app_settings')
      .select('min_driver_balance, admin_bank_info')
      .eq('id', 1)
      .single(),
    supabase.from('profiles').select('wallet_balance').eq('id', user.id).single(),
    supabase
      .from('wallet_topups')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('wallet_mutations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(15),
  ]);

  return {
    userId: user.id,
    minBalance: settingsRes.data?.min_driver_balance ?? 10000,
    adminBankInfo:
      settingsRes.data?.admin_bank_info || 'Hubungi Admin untuk nomor rekening Top-Up',
    walletBalance: profileRes.data?.wallet_balance ?? 0,
    topups: (topupRes.data as WalletTopupItem[]) || [],
    mutations: (mutRes.data as WalletMutationItem[]) || [],
  };
}

export default function DriverWalletClient() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isTopupOpen, setIsTopupOpen] = useState(true);

  const [userId, setUserId] = useState<string>('');
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [minBalance, setMinBalance] = useState<number>(10000);
  const [adminBankInfo, setAdminBankInfo] = useState<string>('');

  const [topups, setTopups] = useState<WalletTopupItem[]>([]);
  const [mutations, setMutations] = useState<WalletMutationItem[]>([]);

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

  const refreshWalletData = useCallback(async () => {
    const data = await fetchWalletSnapshot();
    if (!data) return;

    setUserId(data.userId);
    setMinBalance(data.minBalance);
    setAdminBankInfo(data.adminBankInfo);
    setWalletBalance(data.walletBalance);
    setTopups(data.topups);
    setMutations(data.mutations);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initWallet = async () => {
      const data = await fetchWalletSnapshot();
      if (!isMounted) return;

      if (data) {
        setUserId(data.userId);
        setMinBalance(data.minBalance);
        setAdminBankInfo(data.adminBankInfo);
        setWalletBalance(data.walletBalance);
        setTopups(data.topups);
        setMutations(data.mutations);
      }
      setLoading(false);
    };

    void initWallet();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmitTopup = async (
    amountNum: number,
    proofFile: File | null
  ): Promise<boolean> => {
    if (!amountNum || amountNum < 10000) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Nominal Tidak Valid',
        message: 'Minimal pengajuan Top-Up saldo deposit adalah Rp 10.000.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return false;
    }

    setSubmitting(true);
    try {
      let proofUrl: string | null = null;
      if (proofFile) {
        const ext = proofFile.name.split('.').pop();
        const filePath = `topups/${userId}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('avatars')
          .upload(filePath, proofFile, { upsert: true });
        if (upErr) throw upErr;

        const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        proofUrl = pubData.publicUrl;
      }

      const { error } = await supabase.from('wallet_topups').insert({
        user_id: userId,
        amount: amountNum,
        proof_url: proofUrl,
        status: 'pending',
      });
      if (error) throw error;

      await refreshWalletData();
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Pengajuan Top-Up Terkirim',
        message: `Permintaan Top-Up Rp ${amountNum.toLocaleString('id-ID')} menunggu verifikasi Admin.`,
        confirmText: 'OK',
        onConfirm: closeModal,
      });
      return true;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengunggah bukti transfer.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengajukan Top-Up',
        message: errorMessage,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat dompet kurir..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <WalletBalanceCard
        walletBalance={walletBalance}
        minBalance={minBalance}
        isTopupOpen={isTopupOpen}
        onToggleTopup={() => setIsTopupOpen((prev) => !prev)}
      />

      {isTopupOpen && (
        <WalletTopupForm
          adminBankInfo={adminBankInfo}
          submitting={submitting}
          onSubmitTopup={handleSubmitTopup}
        />
      )}

      <WalletHistorySection topups={topups} mutations={mutations} />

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