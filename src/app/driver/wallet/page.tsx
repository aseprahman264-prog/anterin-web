'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Wallet,
  PlusCircle,
  Upload,
  Loader2,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';

export default function DriverWalletPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [minBalance, setMinBalance] = useState<number>(10000);
  const [adminBankInfo, setAdminBankInfo] = useState<string>('');

  const [topupAmount, setTopupAmount] = useState('50000');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [topups, setTopups] = useState<any[]>([]);
  const [mutations, setMutations] = useState<any[]>([]);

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

  const loadWalletData = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const [settingsRes, profileRes, topupRes, mutRes] = await Promise.all([
      supabase.from('app_settings').select('min_driver_balance, admin_bank_info').eq('id', 1).single(),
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

    if (settingsRes.data) {
      setMinBalance(settingsRes.data.min_driver_balance ?? 10000);
      setAdminBankInfo(
        settingsRes.data.admin_bank_info || 'Hubungi Admin untuk nomor rekening Top-Up'
      );
    }
    if (profileRes.data) setWalletBalance(profileRes.data.wallet_balance ?? 0);
    if (topupRes.data) setTopups(topupRes.data);
    if (mutRes.data) setMutations(mutRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadWalletData();
  }, []);

  const handleSubmitTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(topupAmount);
    if (!amountNum || amountNum < 10000) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Nominal Tidak Valid',
        message: 'Minimal pengajuan Top-Up saldo deposit adalah Rp 10.000.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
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

      setProofFile(null);
      await loadWalletData();
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Pengajuan Top-Up Terkirim',
        message: `Permintaan Top-Up Rp ${amountNum.toLocaleString('id-ID')} menunggu verifikasi Admin.`,
        confirmText: 'OK',
        onConfirm: closeModal,
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengajukan Top-Up',
        message: err.message || 'Terjadi kesalahan saat mengunggah bukti transfer.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
        <p className="text-xs font-bold text-zinc-500">Memuat dompet kurir...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900">Dompet & Deposit</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Kelola saldo deposit untuk mengambil orderan COD maupun Transfer
        </p>
      </div>

      {/* Kartu Saldo */}
      <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-orange-950 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs text-zinc-300 flex items-center gap-1.5 font-semibold">
            <Wallet className="w-4 h-4 text-amber-400" /> Saldo Deposit Aktif
          </span>
          <p className="text-3xl font-extrabold mt-1">
            Rp {walletBalance.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            Batas minimum ambil order: Rp {minBalance.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Form Pengajuan Top-Up */}
      <form
        onSubmit={handleSubmitTopup}
        className="bg-white p-5 sm:p-6 rounded-3xl border border-orange-100 shadow-xs space-y-4"
      >
        <div className="border-b border-zinc-100 pb-3">
          <h2 className="font-extrabold text-sm sm:text-base text-zinc-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-orange-500" /> Ajukan Top-Up Saldo Deposit
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Transfer ke rekening resmi Admin berikut lalu unggah bukti transfer:
          </p>
          <div className="mt-2 p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs font-extrabold text-orange-900">
            {adminBankInfo}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">
              Nominal Top-Up (Rp)
            </label>
            <input
              type="number"
              min={10000}
              step={5000}
              required
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-orange-500"
            />
            <div className="flex gap-1.5 mt-2">
              {['25000', '50000', '100000'].map((nom) => (
                <button
                  key={nom}
                  type="button"
                  onClick={() => setTopupAmount(nom)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-orange-100 hover:text-orange-700 text-zinc-700 cursor-pointer"
                >
                  Rp {Number(nom).toLocaleString('id-ID')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">
              Bukti Transfer (Foto / Screenshot)
            </label>
            <label className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 border-2 border-dashed border-orange-200 hover:border-orange-400 rounded-xl text-xs font-bold text-orange-700 bg-orange-50/50 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span className="truncate">
                {proofFile ? proofFile.name : 'Pilih Foto Bukti Transfer'}
              </span>
              <input
                type="file"
                accept="image/*"
                required
                className="hidden"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-3 rounded-xl bg-zinc-950 hover:bg-orange-600 text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Mengirim Pengajuan...
            </>
          ) : (
            'Kirim Pengajuan Top-Up'
          )}
        </button>
      </form>

      {/* Riwayat Top-Up & Mutasi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 space-y-3">
          <h3 className="font-extrabold text-xs sm:text-sm text-zinc-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-orange-500" /> Status Pengajuan Top-Up
          </h3>
          {topups.length === 0 ? (
            <p className="text-xs text-zinc-400">Belum ada pengajuan Top-Up.</p>
          ) : (
            <div className="space-y-2">
              {topups.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between text-xs p-3 rounded-xl bg-zinc-50 border border-zinc-100"
                >
                  <div>
                    <p className="font-extrabold text-zinc-900">
                      Rp {t.amount.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-zinc-400">
                      {new Date(t.created_at).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      t.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : t.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {t.status === 'approved'
                      ? 'Disetujui'
                      : t.status === 'rejected'
                      ? 'Ditolak'
                      : 'Menunggu Admin'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 space-y-3">
          <h3 className="font-extrabold text-xs sm:text-sm text-zinc-900 flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-emerald-600" /> Riwayat Mutasi Saldo
          </h3>
          {mutations.length === 0 ? (
            <p className="text-xs text-zinc-400">Belum ada mutasi saldo.</p>
          ) : (
            <div className="space-y-2">
              {mutations.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 text-xs p-3 rounded-xl bg-zinc-50 border border-zinc-100"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {m.amount >= 0 ? (
                      <ArrowDownLeft className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                    <p className="text-zinc-700 truncate">{m.description}</p>
                  </div>
                  <span
                    className={`font-extrabold shrink-0 ${
                      m.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {m.amount >= 0 ? '+' : ''}
                    Rp {m.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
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