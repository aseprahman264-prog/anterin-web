'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [brand, setBrand] = useState<{
    name: string;
    tagline: string;
    logoUrl: string | null;
    apkIconUrl: string | null;
    loginBannerUrl: string | null;
  }>({
    name: 'ANTERIN',
    tagline: 'Akses terbatas hanya untuk pengelola sistem',
    logoUrl: null,
    apkIconUrl: null,
    loginBannerUrl: null,
  });

  useEffect(() => {
    let isMounted = true;

    const loadBrand = async () => {
      const { data } = await supabase
        .from('app_settings')
        .select('app_name, app_tagline, web_logo_url, apk_icon_url, admin_login_banner_url')
        .eq('id', 1)
        .maybeSingle();

      if (!isMounted || !data) return;

      setBrand({
        name: data.app_name || 'ANTERIN',
        tagline: data.app_tagline || 'Akses terbatas hanya untuk pengelola sistem',
        logoUrl: data.web_logo_url || null,
        apkIconUrl: data.apk_icon_url || null,
        loginBannerUrl: data.admin_login_banner_url || null,
      });

      if (data.app_name) {
        document.title = `${data.app_name} - Login Administrator`;
      }
    };

    loadBrand();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !authData.user) {
        throw new Error('Email atau kata sandi admin salah.');
      }

      const { data: adminRecord, error: adminError } = await supabase
        .from('admins')
        .select('id, full_name, is_active')
        .eq('id', authData.user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (adminError || !adminRecord) {
        await supabase.auth.signOut();
        throw new Error('Akses ditolak. Akun ini tidak terdaftar sebagai Administrator.');
      }

      window.location.replace('/admin');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk ke panel admin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1F1F1F] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden">
        {/* Header: Banner khusus admin dengan tinggi lebih ramping */}
        {brand.loginBannerUrl ? (
          <div className="relative w-full h-36 sm:h-40 bg-[#1F1F1F] overflow-hidden">
            <img
              src={brand.loginBannerUrl}
              alt={`Banner Login ${brand.name}`}
              className="w-full h-full object-cover object-center"
            />
          </div>
        ) : (
          <div className="bg-gradient-to-br from-[#1F1F1F] via-zinc-900 to-[#E60023] px-6 py-8 text-white text-center relative overflow-hidden">
            {brand.logoUrl ? (
              <div className="mb-3 flex justify-center">
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="h-16 sm:h-20 w-auto object-contain mx-auto drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
                />
              </div>
            ) : brand.apkIconUrl ? (
              <div className="mb-3 flex justify-center">
                <img
                  src={brand.apkIconUrl}
                  alt={brand.name}
                  className="w-14 h-14 rounded-2xl object-contain mx-auto shadow-md"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 text-[#2ECC71] flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
            )}

            <h1 className="text-xl font-extrabold tracking-tight">
              Portal Administrator {brand.name}
            </h1>
            <p className="text-xs text-white/85 mt-1 line-clamp-1">{brand.tagline}</p>
          </div>
        )}

        {/* Form Login Khusus Admin */}
        <form onSubmit={handleAdminLogin} className="p-6 sm:p-7 space-y-4">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#E60023] text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5">
              Email Administrator
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@anterin.id"
                className="w-full pl-10 pr-4 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#1F1F1F] p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#E60023] hover:bg-[#C4001D] active:scale-[0.99] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-[#E60023]/25 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi Akses...</span>
              </>
            ) : (
              <>
                <span>Masuk ke Panel Admin</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}