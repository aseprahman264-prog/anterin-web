'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function AdminSecurityTab() {
  const [adminUserId, setAdminUserId] = useState('');
  const [currentAdminEmail, setCurrentAdminEmail] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [savingAccount, setSavingAccount] = useState(false);
  const [accountNotice, setAccountNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
    setAccountNotice(null);

    const trimmedEmail = adminEmail.trim();
    const emailChanged = trimmedEmail !== '' && trimmedEmail !== currentAdminEmail;
    const passwordChanged = newPassword.length > 0;

    if (!emailChanged && !passwordChanged) {
      setAccountNotice({
        type: 'error',
        text: 'Tidak ada perubahan email maupun kata sandi baru.',
      });
      return;
    }

    if (passwordChanged) {
      if (newPassword.length < 6) {
        setAccountNotice({
          type: 'error',
          text: 'Kata sandi baru minimal 6 karakter.',
        });
        return;
      }
      if (newPassword !== confirmPassword) {
        setAccountNotice({
          type: 'error',
          text: 'Konfirmasi kata sandi baru tidak cocok.',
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
      setAccountNotice({
        type: 'success',
        text:
          emailChanged && passwordChanged
            ? 'Email dan kata sandi administrator berhasil diperbarui! (Cek inbox jika diminta verifikasi).'
            : emailChanged
            ? 'Email administrator berhasil diperbarui! (Cek inbox jika diminta verifikasi).'
            : 'Kata sandi administrator berhasil diperbarui!',
      });
    } catch (err: unknown) {
      setAccountNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui akun administrator.',
      });
    } finally {
      setSavingAccount(false);
    }
  };

  return (
    <form
      onSubmit={handleUpdateAdminCredentials}
      className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-5"
    >
      <div className="border-b border-zinc-100 pb-3 flex items-center gap-2">
        <KeyRound className="w-4 h-4 text-[#E60023]" />
        <div>
          <h2 className="font-bold text-sm text-[#1F1F1F]">Keamanan Akun Administrator</h2>
          <p className="text-xs text-zinc-400">
            Ubah email masuk atau kata sandi akun administrator yang sedang login
          </p>
        </div>
      </div>

      {accountNotice && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2 border ${
            accountNotice.type === 'success'
              ? 'bg-[#2ECC71]/15 border-[#2ECC71]/40 text-[#1F1F1F]'
              : 'bg-[#E60023]/10 border-[#E60023]/30 text-[#E60023]'
          }`}
        >
          {accountNotice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#2ECC71] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#E60023] shrink-0 mt-0.5" />
          )}
          <span>{accountNotice.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Email Login Admin
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@anterin.id"
              className="w-full pl-9 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Kata Sandi Baru <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full pl-9 pr-9 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#1F1F1F] p-1 cursor-pointer"
            >
              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Konfirmasi Kata Sandi Baru
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi sandi baru"
              className="w-full pl-9 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-zinc-100 flex justify-end">
        <button
          type="submit"
          disabled={savingAccount}
          className="w-full sm:w-auto px-5 py-2.5 bg-[#E60023] hover:opacity-95 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#E60023]/20 transition cursor-pointer disabled:opacity-50"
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
  );
}