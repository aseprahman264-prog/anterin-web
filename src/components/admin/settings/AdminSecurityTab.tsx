'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

export default function AdminSecurityTab() {
  const [adminUserId, setAdminUserId] = useState('');
  const [currentAdminEmail, setCurrentAdminEmail] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [savingAccount, setSavingAccount] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    detailBadge?: string;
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

  useEffect(() => {
    let isMounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!isMounted || !data.user) return;
      setAdminUserId(data.user.id);
      setCurrentAdminEmail(data.user.email || '');
      setAdminEmail(data.user.email || '');
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleUpdateAdminCredentials = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = adminEmail.trim();
    const emailChanged = trimmedEmail !== '' && trimmedEmail !== currentAdminEmail;
    const passwordChanged = newPassword.length > 0;

    if (!emailChanged && !passwordChanged) {
      setModal({
        isOpen: true,
        variant: 'info',
        title: 'Tidak Ada Perubahan',
        message: 'Silakan ubah alamat email baru atau isi kata sandi baru terlebih dahulu sebelum menyimpan.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    if (passwordChanged) {
      if (newPassword.length < 6) {
        setModal({
          isOpen: true,
          variant: 'warning',
          title: 'Kata Sandi Terlalu Pendek',
          message: 'Kata sandi baru administrator minimal terdiri dari 6 karakter demi keamanan akun.',
          confirmText: 'Perbaiki Sandi',
          onConfirm: closeModal,
        });
        return;
      }
      if (newPassword !== confirmPassword) {
        setModal({
          isOpen: true,
          variant: 'warning',
          title: 'Konfirmasi Sandi Tidak Cocok',
          message: 'Pastikan isian Konfirmasi Kata Sandi Baru sama persis dengan Kata Sandi Baru.',
          confirmText: 'Periksa Ulang',
          onConfirm: closeModal,
        });
        return;
      }
    }

    setSavingAccount(true);

    try {
      const updatePayload: { email?: string; password?: string } = {};
      if (emailChanged) updatePayload.email = trimmedEmail;
      if (passwordChanged) updatePayload.password = newPassword;

      const { error: authUpdateError } = await supabase.auth.updateUser(updatePayload);
      if (authUpdateError) throw authUpdateError;

      if (emailChanged && adminUserId) {
        await supabase
          .from('admins')
          .update({ email: trimmedEmail })
          .eq('id', adminUserId);

        setCurrentAdminEmail(trimmedEmail);
      }

      setNewPassword('');
      setConfirmPassword('');
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Akun Admin Diperbarui!',
        message:
          emailChanged && passwordChanged
            ? 'Email dan kata sandi administrator berhasil diperbarui. Periksa kotak masuk email jika diminta verifikasi.'
            : emailChanged
            ? 'Email administrator berhasil diperbarui. Periksa kotak masuk email jika diminta verifikasi.'
            : 'Kata sandi administrator berhasil diperbarui.',
        detailBadge: trimmedEmail || currentAdminEmail,
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Memperbarui Akun',
        message: err instanceof Error ? err.message : 'Gagal memperbarui kredensial administrator.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSavingAccount(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleUpdateAdminCredentials}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5"
      >
        {/* Header Form */}
        <div className="border-b border-slate-100 pb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#CC001F] text-white shadow-2xs flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-extrabold text-sm text-slate-800">
                Keamanan Akun Administrator
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ubah email masuk atau kata sandi akun administrator yang sedang login.
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-50 text-[#CC001F] border border-rose-200 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#CC001F]" />
            <span>Akses Admin</span>
          </span>
        </div>

        {/* Input Email & Kata Sandi */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Email Login Admin
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@anterin.id"
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Kata Sandi Baru <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                title={showNewPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi sandi baru"
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
              />
            </div>
          </div>
        </div>

        {/* Tombol Simpan */}
        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={savingAccount}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#CC001F] hover:bg-[#B3001B] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-[#CC001F]/25 transition cursor-pointer"
          >
            {savingAccount ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memperbarui Akun...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Perbarui Email / Sandi Admin</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Modal Notifikasi & Peringatan */}
      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </>
  );
}