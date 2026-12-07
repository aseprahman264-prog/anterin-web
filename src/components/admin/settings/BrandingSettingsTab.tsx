'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import {
  Globe,
  Smartphone,
  ShieldCheck,
  Upload,
  Trash2,
  Save,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  settings: AppSettingsData;
  onUpdated: (updated: Partial<AppSettingsData>) => void;
}

export default function BrandingSettingsTab({ settings, onUpdated }: Props) {
  const [appName, setAppName] = useState(settings.app_name);
  const [appTagline, setAppTagline] = useState(settings.app_tagline);
  const [webLogoUrl, setWebLogoUrl] = useState(settings.web_logo_url);
  const [apkIconUrl, setApkIconUrl] = useState(settings.apk_icon_url);
  const [adminLoginBannerUrl, setAdminLoginBannerUrl] = useState(settings.admin_login_banner_url);

  const [webLogoFile, setWebLogoFile] = useState<File | null>(null);
  const [webLogoPreview, setWebLogoPreview] = useState<string | null>(null);
  const [apkIconFile, setApkIconFile] = useState<File | null>(null);
  const [apkIconPreview, setApkIconPreview] = useState<string | null>(null);
  const [adminBannerFile, setAdminBannerFile] = useState<File | null>(null);
  const [adminBannerPreview, setAdminBannerPreview] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const uploadBrandAsset = async (file: File, prefix: string): Promise<string> => {
    const ext = file.name.split('.').pop();
    const path = `branding/${prefix}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true });

    if (error) throw new Error(`Gagal upload ${prefix}: ${error.message}`);

    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);

    try {
      let finalWebLogo = webLogoUrl;
      let finalApkIcon = apkIconUrl;
      let finalAdminBanner = adminLoginBannerUrl;

      if (webLogoFile) {
        finalWebLogo = await uploadBrandAsset(webLogoFile, 'web-logo');
        setWebLogoUrl(finalWebLogo);
        setWebLogoFile(null);
      }

      if (apkIconFile) {
        finalApkIcon = await uploadBrandAsset(apkIconFile, 'apk-icon');
        setApkIconUrl(finalApkIcon);
        setApkIconFile(null);
      }

      if (adminBannerFile) {
        finalAdminBanner = await uploadBrandAsset(adminBannerFile, 'admin-login-banner');
        setAdminLoginBannerUrl(finalAdminBanner);
        setAdminBannerFile(null);
        setAdminBannerPreview(null);
      }

      const payload = {
        id: 1,
        app_name: appName,
        app_tagline: appTagline,
        web_logo_url: finalWebLogo || null,
        apk_icon_url: finalApkIcon || null,
        admin_login_banner_url: finalAdminBanner || null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('app_settings').upsert(payload);
      if (error) throw error;

      onUpdated({
        app_name: appName,
        app_tagline: appTagline,
        web_logo_url: finalWebLogo,
        apk_icon_url: finalApkIcon,
        admin_login_banner_url: finalAdminBanner,
      });

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menyimpan identitas brand');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-5"
    >
      <div className="border-b border-zinc-100 pb-3 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-sm text-[#1F1F1F]">Identitas &amp; Logo Aplikasi (Web &amp; APK)</h2>
          <p className="text-xs text-zinc-400">
            Atur nama, tagline, logo website, ikon APK, serta banner header login administrator
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#1F1F1F] text-white">
          <span className="w-2 h-2 rounded-full bg-[#E60023]" />
          <span className="w-2 h-2 rounded-full bg-[#2ECC71]" />
          <span>Brand Kit</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Nama Aplikasi <span className="text-[#E60023]">*</span>
          </label>
          <input
            type="text"
            required
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            placeholder="ANTERiN"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Tagline / Slogan Utama
          </label>
          <input
            type="text"
            value={appTagline}
            onChange={(e) => setAppTagline(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
            placeholder="TINGGAL PESAN, KAMI ANTERiN!"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Logo Web */}
        <div className="md:col-span-7 p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col justify-between space-y-3">
          <div className="flex items-center gap-2 text-[#1F1F1F]">
            <Globe className="w-4 h-4 text-[#2ECC71] shrink-0" />
            <div>
              <p className="text-xs font-bold">Logo Utama Website (Landscape)</p>
              <p className="text-[11px] text-zinc-400">Header, Sidebar &amp; Halaman Masuk</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-44 h-24 rounded-2xl bg-[#1F1F1F] border border-zinc-800 p-2.5 flex items-center justify-center overflow-hidden shrink-0">
              {webLogoPreview || webLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={webLogoPreview || webLogoUrl}
                  alt="Logo Web"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="font-extrabold text-xl tracking-wide text-white">
                  ANTER<span className="text-[#E60023]">i</span>N
                </span>
              )}
            </div>

            <label className="w-full cursor-pointer flex-1 border-2 border-dashed border-zinc-300 hover:border-[#2ECC71] bg-white rounded-xl p-3 text-center transition">
              <Upload className="w-4 h-4 text-[#2ECC71] mx-auto mb-1" />
              <span className="block text-xs font-semibold text-[#1F1F1F]">Upload Logo Web</span>
              <span className="block text-[10px] text-zinc-400">PNG Transparan</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setWebLogoFile(f);
                  setWebLogoPreview(f ? URL.createObjectURL(f) : null);
                }}
              />
            </label>
          </div>
        </div>

        {/* Ikon APK */}
        <div className="md:col-span-5 p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col justify-between space-y-3">
          <div className="flex items-center gap-2 text-[#1F1F1F]">
            <Smartphone className="w-4 h-4 text-[#E60023] shrink-0" />
            <div>
              <p className="text-xs font-bold">Ikon APK / Tab Browser</p>
              <p className="text-[11px] text-zinc-400">Bentuk kotak 1:1 untuk ikon HP</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {apkIconPreview || apkIconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={apkIconPreview || apkIconUrl}
                alt="Ikon APK"
                className="w-20 h-20 rounded-2xl object-cover bg-[#1F1F1F] border border-zinc-800 shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-[#1F1F1F] text-white flex items-center justify-center font-extrabold text-xl shrink-0 border border-zinc-800">
                A<span className="text-[#2ECC71]">.</span>
              </div>
            )}

            <label className="cursor-pointer flex-1 border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-3 text-center transition">
              <Upload className="w-4 h-4 text-[#E60023] mx-auto mb-1" />
              <span className="block text-xs font-semibold text-[#1F1F1F]">Pilih Ikon</span>
              <span className="block text-[10px] text-zinc-400">Kotak 1:1</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setApkIconFile(f);
                  setApkIconPreview(f ? URL.createObjectURL(f) : null);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Banner Login Admin */}
      <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1F1F1F]">
            <ShieldCheck className="w-4 h-4 text-[#E60023] shrink-0" />
            <div>
              <p className="text-xs font-bold">Banner Latar Belakang Login Admin (/admin/login)</p>
              <p className="text-[11px] text-zinc-400">
                Foto banner header di halaman masuk khusus administrator (ideal 1200 × 450 px)
              </p>
            </div>
          </div>

          {(adminBannerPreview || adminLoginBannerUrl) && (
            <button
              type="button"
              onClick={() => {
                setAdminBannerFile(null);
                setAdminBannerPreview(null);
                setAdminLoginBannerUrl('');
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E60023] hover:bg-[#E60023]/15 bg-[#E60023]/10 px-2.5 py-1.5 rounded-lg transition cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Banner</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-7 h-28 rounded-2xl bg-[#1F1F1F] border border-zinc-800 overflow-hidden relative flex items-center justify-center">
            {adminBannerPreview || adminLoginBannerUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={adminBannerPreview || adminLoginBannerUrl}
                alt="Preview Banner Login Admin"
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="text-center text-white/85 px-4">
                <p className="text-xs font-bold">Belum ada banner khusus</p>
                <p className="text-[10px] text-zinc-400">Menggunakan latar gelap #1F1F1F bawaan</p>
              </div>
            )}
          </div>

          <label className="sm:col-span-5 cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-4 text-center transition">
            <Upload className="w-4 h-4 text-[#E60023] mx-auto mb-1" />
            <span className="block text-xs font-semibold text-[#1F1F1F]">
              {adminBannerPreview || adminLoginBannerUrl ? 'Ganti Banner Login' : 'Upload Banner Login'}
            </span>
            <span className="block text-[10px] text-zinc-400">JPG / PNG / WebP (1200×450 px)</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                setAdminBannerFile(f);
                setAdminBannerPreview(f ? URL.createObjectURL(f) : null);
              }}
            />
          </label>
        </div>
      </div>

      {/* Tombol Simpan Bagian Ini */}
      <div className="pt-2 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        {savedNotice ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1F] bg-[#2ECC71]/15 border border-[#2ECC71]/40 px-4 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
            <span>Identitas &amp; logo aplikasi berhasil disimpan!</span>
          </div>
        ) : (
          <div />
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-5 py-2.5 bg-[#2ECC71] hover:opacity-95 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#2ECC71]/25 transition cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Simpan Identitas &amp; Logo</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}