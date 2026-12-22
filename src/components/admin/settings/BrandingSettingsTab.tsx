'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import {
  Globe,
  Smartphone,
  ShieldCheck,
  Upload,
  Trash2,
  Save,
  Loader2,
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

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    detailBadge?: string;
    confirmText: string;
    cancelText?: string;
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

  const handleConfirmDeleteBanner = () => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Banner Login Admin?',
      message:
        'Banner khusus pada halaman masuk administrator (/admin/login) akan dihapus. Klik Simpan Identitas & Logo setelahnya untuk menerapkan perubahan.',
      confirmText: 'Ya, Hapus Banner',
      cancelText: 'Batal',
      onConfirm: () => {
        setAdminBannerFile(null);
        setAdminBannerPreview(null);
        setAdminLoginBannerUrl('');
        closeModal();
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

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

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Identitas Brand Disimpan!',
        message:
          'Nama aplikasi, tagline, logo website, ikon APK, dan banner halaman login admin berhasil diperbarui.',
        detailBadge: appName,
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menyimpan Pengaturan',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan identitas brand.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5"
      >
        {/* Header Form */}
        <div className="border-b border-slate-100 pb-3.5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-sm text-slate-800">
              Identitas &amp; Logo Aplikasi (Web &amp; APK)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Atur nama, tagline, logo website, ikon APK, serta banner header login administrator.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-[#008A15] border border-emerald-200 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
            <span>Brand Kit</span>
          </span>
        </div>

        {/* Nama Aplikasi & Tagline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Nama Aplikasi <span className="text-[#CC001F]">*</span>
            </label>
            <input
              type="text"
              required
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-extrabold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
              placeholder="ANTERiN"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Tagline / Slogan Utama
            </label>
            <input
              type="text"
              value={appTagline}
              onChange={(e) => setAppTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
              placeholder="Pesan apa saja, kami ANTERiN."
            />
          </div>
        </div>

        {/* Logo Web (Landscape) & Ikon APK (Kotak 1:1) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Logo Web */}
          <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col justify-between gap-3.5">
            <div className="flex items-center gap-2.5 text-slate-800">
              <span className="w-8 h-8 rounded-xl bg-[#009E19] text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Globe className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold">Logo Utama Website (Landscape)</p>
                <p className="text-[11px] text-slate-500">Header, Sidebar &amp; Halaman Masuk</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
              <div className="sm:col-span-7 w-full aspect-[16/6] rounded-2xl bg-white border border-slate-200/90 p-3 flex items-center justify-center overflow-hidden shadow-2xs">
                {webLogoPreview || webLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={webLogoPreview || webLogoUrl}
                    alt="Logo Web"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="font-extrabold text-xl tracking-wide text-slate-800">
                    ANTER<span className="text-[#CC001F]">i</span>N
                  </span>
                )}
              </div>

              <label className="sm:col-span-5 cursor-pointer border-2 border-dashed border-slate-300 hover:border-[#009E19] bg-white hover:bg-emerald-50/40 rounded-2xl p-3.5 flex flex-col items-center justify-center text-center transition min-h-[88px]">
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-[#009E19] flex items-center justify-center mb-1.5">
                  <Upload className="w-4 h-4" />
                </span>
                <span className="block text-xs font-extrabold text-slate-800">Upload Logo Web</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">PNG Transparan</span>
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

          {/* Ikon APK (Proporsional Kotak 1:1) */}
          <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col justify-between gap-3.5">
            <div className="flex items-center gap-2.5 text-slate-800">
              <span className="w-8 h-8 rounded-xl bg-[#CC001F] text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Smartphone className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold">Ikon APK / Tab Browser</p>
                <p className="text-[11px] text-slate-500">Bentuk kotak 1:1 untuk ikon HP</p>
              </div>
            </div>

            <div className="flex items-stretch gap-3.5">
              <div className="w-24 aspect-square rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-2xs shrink-0 flex items-center justify-center">
                {apkIconPreview || apkIconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={apkIconPreview || apkIconUrl}
                    alt="Ikon APK"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#CC001F] text-white flex items-center justify-center font-extrabold text-2xl">
                    A<span className="text-emerald-200">.</span>
                  </div>
                )}
              </div>

              <label className="cursor-pointer flex-1 border-2 border-dashed border-slate-300 hover:border-[#CC001F] bg-white hover:bg-rose-50/40 rounded-2xl p-3.5 flex flex-col items-center justify-center text-center transition">
                <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#CC001F] flex items-center justify-center mb-1.5">
                  <Upload className="w-4 h-4" />
                </span>
                <span className="block text-xs font-extrabold text-slate-800">Pilih Ikon</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Kotak 1:1</span>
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

        {/* Banner Login Admin (Proporsional Rasio 1200 × 450 px / 8:3) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-slate-800">
              <span className="w-8 h-8 rounded-xl bg-[#0277BD] text-white flex items-center justify-center shrink-0 shadow-2xs">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold">
                  Banner Latar Belakang Login Admin (/admin/login)
                </p>
                <p className="text-[11px] text-slate-500">
                  Foto banner header di halaman masuk khusus administrator (ideal 1200 × 450 px)
                </p>
              </div>
            </div>

            {(adminBannerPreview || adminLoginBannerUrl) && (
              <button
                type="button"
                onClick={handleConfirmDeleteBanner}
                className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#CC001F] hover:bg-[#CC001F] hover:text-white bg-rose-50 border border-rose-200 hover:border-[#CC001F] px-3 py-1.5 rounded-xl transition cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Banner</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-8 w-full aspect-[1200/450] rounded-2xl bg-gradient-to-r from-[#CC001F] to-[#009E19] border border-slate-200/90 overflow-hidden relative flex items-center justify-center shadow-2xs">
              {adminBannerPreview || adminLoginBannerUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={adminBannerPreview || adminLoginBannerUrl}
                  alt="Preview Banner Login Admin"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="text-center text-white px-4">
                  <p className="text-xs sm:text-sm font-extrabold">Belum ada banner khusus</p>
                  <p className="text-[10px] sm:text-[11px] text-white/85 mt-0.5">
                    Rasio proporsional 1200 × 450 px (8:3)
                  </p>
                </div>
              )}
            </div>

            <label className="md:col-span-4 cursor-pointer border-2 border-dashed border-slate-300 hover:border-[#0277BD] bg-white hover:bg-sky-50/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center transition min-h-[112px]">
              <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#0277BD] flex items-center justify-center mb-2">
                <Upload className="w-4 h-4" />
              </span>
              <span className="block text-xs font-extrabold text-slate-800">
                {adminBannerPreview || adminLoginBannerUrl
                  ? 'Ganti Banner Login'
                  : 'Upload Banner Login'}
              </span>
              <span className="block text-[10px] text-slate-400 mt-0.5">
                JPG / PNG / WebP (1200×450 px)
              </span>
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
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#009E19] hover:bg-[#008A15] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-[#009E19]/25 transition cursor-pointer"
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

      {/* Modal Konfirmasi & Notifikasi ANTERiN */}
      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </>
  );
}