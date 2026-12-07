'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Save,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
} from 'lucide-react';

export default function AdminProfileClient() {
  const [loading, setLoading] = useState(true);
  const [adminId, setAdminId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [joinedAt, setJoinedAt] = useState('');

  // State simpan nama profil
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // State ubah password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user || !isMounted) return;

        setAdminId(session.user.id);
        setJoinedAt(session.user.created_at || '');

        const { data: adminRecord } = await supabase
          .from('admins')
          .select('full_name, email')
          .eq('id', session.user.id)
          .maybeSingle();

        if (!isMounted) return;

        const resolvedEmail = adminRecord?.email || session.user.email || '';
        const resolvedName =
          adminRecord?.full_name ||
          session.user.user_metadata?.full_name ||
          resolvedEmail.split('@')[0] ||
          'Administrator';

        setEmail(resolvedEmail);
        setFullName(resolvedName);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (!fullName.trim()) {
      setProfileFeedback({ type: 'error', text: 'Nama lengkap admin wajib diisi.' });
      return;
    }

    setSavingProfile(true);
    try {
      const cleanName = fullName.trim();

      const { error: dbErr } = await supabase
        .from('admins')
        .update({ full_name: cleanName })
        .eq('id', adminId);

      if (dbErr) throw dbErr;

      await supabase.auth.updateUser({
        data: { full_name: cleanName },
      });

      setProfileFeedback({
        type: 'success',
        text: 'Nama profil administrator berhasil diperbarui.',
      });
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui profil admin.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'Password baru minimal harus 6 karakter.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Konfirmasi password baru tidak cocok.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        type: 'success',
        text: 'Password akun berhasil diubah. Gunakan password baru pada sesi login berikutnya.',
      });
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const getInitials = (name: string) => {
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'AD'
    );
  };

  if (loading) {
    return <AnterinLoader transparent message="Memuat profil administrator..." />;
  }

  return (
    <div className="space-y-6 pb-8">
      {/* HEADER BANNER PROFIL */}
      <div className="bg-[#1F1F1F] text-white rounded-3xl p-6 sm:p-7 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#E60023] text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md shadow-[#E60023]/30 relative">
              {getInitials(fullName)}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#2ECC71] border-2 border-[#1F1F1F]" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2ECC71]/15 text-[#2ECC71] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Administrator Aktif</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">{fullName}</h1>
              <p className="text-xs text-zinc-300 mt-0.5">{email}</p>
            </div>
          </div>

          {joinedAt && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-300 self-start sm:self-center">
              <CalendarDays className="w-4 h-4 text-[#2ECC71]" />
              <span>
                Terdaftar:{' '}
                <strong className="text-white">
                  {new Date(joinedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* GRID FORM PROFIL & KEAMANAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* KARTU 1: INFORMASI IDENTITAS ADMIN */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
            <span className="w-10 h-10 rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#1F1F1F]">Informasi Akun Admin</h2>
              <p className="text-xs text-zinc-500">Perbarui nama tampilan administrator panel.</p>
            </div>
          </div>

          {profileFeedback && (
            <div
              className={`flex items-center gap-2 p-3 rounded-2xl text-xs font-bold ${
                profileFeedback.type === 'success'
                  ? 'bg-[#2ECC71]/15 text-emerald-800 border border-[#2ECC71]/30'
                  : 'bg-[#E60023]/10 text-[#E60023] border border-[#E60023]/25'
              }`}
            >
              {profileFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileFeedback.text}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5">
                Nama Lengkap Admin
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Admin Utama ANTERiN"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5">
                Email Login
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-500 cursor-not-allowed"
                />
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                Email terdaftar pada kredensial autentikasi utama Supabase.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 bg-[#E60023] hover:bg-[#C4001D] disabled:opacity-60 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl shadow-md shadow-[#E60023]/20 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil'}</span>
            </button>
          </div>
        </form>

        {/* KARTU 2: GANTI PASSWORD */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
            <span className="w-10 h-10 rounded-2xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#1F1F1F]">Keamanan & Password</h2>
              <p className="text-xs text-zinc-500">Ganti kata sandi untuk menjaga keamanan panel.</p>
            </div>
          </div>

          {passwordFeedback && (
            <div
              className={`flex items-center gap-2 p-3 rounded-2xl text-xs font-bold ${
                passwordFeedback.type === 'success'
                  ? 'bg-[#2ECC71]/15 text-emerald-800 border border-[#2ECC71]/30'
                  : 'bg-[#E60023]/10 text-[#E60023] border border-[#E60023]/25'
              }`}
            >
              {passwordFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{passwordFeedback.text}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center justify-center gap-2 bg-[#1F1F1F] hover:bg-zinc-800 disabled:opacity-60 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-[#2ECC71]" />
              <span>{savingPassword ? 'Memperbarui...' : 'Ubah Password'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}