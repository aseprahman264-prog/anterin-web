'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Loader2,
  Upload,
  Eye,
  EyeOff,
  Type,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface HeroBanner {
  id: string;
  image_url: string;
  title: string;
  subtitle: string;
  show_text: boolean;
  sort_order: number;
  is_active: boolean;
}

export default function HeroBannersManager() {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newShowText, setNewShowText] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const refreshBanners = async () => {
    const { data } = await supabase
      .from('hero_banners')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    setBanners((data as HeroBanner[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    const initBanners = async () => {
      const { data } = await supabase
        .from('hero_banners')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (!isMounted) return;
      setBanners((data as HeroBanner[]) || []);
      setLoading(false);
    };

    initBanners();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      alert('Pilih gambar banner terlebih dahulu!');
      return;
    }

    setUploading(true);
    try {
      const ext = imageFile.name.split('.').pop();
      const path = `hero-banners/banner-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, imageFile, { upsert: true });

      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from('avatars').getPublicUrl(path);

      const { error: insErr } = await supabase.from('hero_banners').insert({
        image_url: pub.publicUrl,
        title: newTitle.trim(),
        subtitle: newSubtitle.trim(),
        show_text: newShowText,
        sort_order: banners.length + 1,
        is_active: true,
      });

      if (insErr) throw insErr;

      setNewTitle('');
      setNewSubtitle('');
      setNewShowText(false);
      setImageFile(null);
      setImagePreview(null);
      await refreshBanners();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menambah banner utama');
    } finally {
      setUploading(false);
    }
  };

  const toggleBannerField = async (id: string, field: 'is_active' | 'show_text', val: boolean) => {
    await supabase.from('hero_banners').update({ [field]: !val }).eq('id', id);
    await refreshBanners();
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= banners.length) return;

    const current = banners[index];
    const target = banners[targetIdx];

    await Promise.all([
      supabase.from('hero_banners').update({ sort_order: targetIdx }).eq('id', current.id),
      supabase.from('hero_banners').update({ sort_order: index }).eq('id', target.id),
    ]);
    await refreshBanners();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus banner utama ini?')) return;
    await supabase.from('hero_banners').delete().eq('id', id);
    await refreshBanners();
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-5">
      <div className="border-b border-zinc-100 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-[#E60023]" />
          <div>
            <h2 className="font-bold text-sm text-[#1F1F1F]">
              Carousel Banner Utama Halaman Pelanggan ({banners.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Ukuran proporsional sesuai banner halaman depan (Rasio 21:8 / 1200×450 px). Bisa upload lebih dari 1 banner.
            </p>
          </div>
        </div>
      </div>

      {/* Form Tambah Banner Baru */}
      <form
        onSubmit={handleAddBanner}
        className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-4"
      >
        <p className="text-xs font-bold text-[#1F1F1F]">Tambah Banner Baru</p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Preview Proporsional 21:8 */}
          <div className="md:col-span-6">
            <div
              className={`relative w-full aspect-[21/8] rounded-xl overflow-hidden flex items-center justify-center transition ${
                imagePreview
                  ? 'border border-zinc-200 bg-[#1F1F1F]'
                  : 'border-2 border-dashed border-zinc-300 bg-white'
              }`}
            >
              {imagePreview ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Preview Banner"
                    className="w-full h-full object-cover object-center"
                  />
                  {newShowText && (
                    <div className="absolute inset-0 bg-gradient-to-r from-[#1F1F1F]/80 via-[#1F1F1F]/40 to-transparent flex flex-col justify-center p-4 text-white">
                      <p className="text-sm font-black uppercase leading-tight">
                        {newTitle || 'JUDUL PROMO'}
                      </p>
                      {newSubtitle && (
                        <p className="text-[11px] font-semibold text-white/90 mt-0.5">
                          {newSubtitle}
                        </p>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center p-4">
                  <div className="w-9 h-9 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center mx-auto mb-1.5">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-bold text-[#1F1F1F]">
                    Pratinjau Banner (1200×450 px)
                  </p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">
                    Pilih gambar di sebelah kanan untuk melihat hasil
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Input Upload & Sakelar Teks */}
          <div className="md:col-span-6 space-y-3">
            <label className="cursor-pointer block w-full border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-3 text-center transition">
              <Upload className="w-4 h-4 text-[#E60023] mx-auto mb-1" />
              <span className="block text-xs font-bold text-[#1F1F1F]">
                {imageFile ? imageFile.name : 'Pilih Gambar Banner (Rasio 21:8)'}
              </span>
              <span className="block text-[10px] text-zinc-400">
                Rekomendasi 1200×450 px (JPG / PNG / WebP)
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setImageFile(f);
                  setImagePreview(f ? URL.createObjectURL(f) : null);
                }}
              />
            </label>

            {/* Sakelar Tampilkan Teks */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-zinc-200">
              <div className="flex items-center gap-2">
                <Type className="w-3.5 h-3.5 text-[#2ECC71]" />
                <span className="text-xs font-bold text-[#1F1F1F]">
                  Munculkan Teks di Atas Banner
                </span>
              </div>
              <input
                type="checkbox"
                checked={newShowText}
                onChange={(e) => setNewShowText(e.target.checked)}
                className="w-4 h-4 accent-[#2ECC71] cursor-pointer"
              />
            </div>

            {newShowText && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Judul Promo (Mis: BELI 1 GRATIS 1)"
                  className="px-3 py-2 border border-zinc-200 rounded-xl text-xs bg-white text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                />
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Subjudul (Mis: Pesan Sekarang!)"
                  className="px-3 py-2 border border-zinc-200 rounded-xl text-xs bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !imageFile}
              className="w-full py-2.5 bg-[#E60023] hover:opacity-95 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-[#E60023]/20 transition cursor-pointer"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Mengunggah Banner...
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Tambahkan ke Daftar Banner
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Daftar Banner yang Sudah Terpasang */}
      {loading ? (
        <p className="text-xs text-zinc-400">Memuat daftar banner...</p>
      ) : banners.length === 0 ? (
        <p className="text-xs text-zinc-400 text-center py-4">
          Belum ada banner custom. Tambahkan minimal 1 gambar di atas.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {banners.map((b, idx) => (
            <div
              key={b.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition ${
                b.is_active ? 'border-zinc-200 bg-white' : 'border-zinc-200 bg-zinc-50 opacity-60'
              }`}
            >
              <div className="relative w-full aspect-[21/8] bg-zinc-100 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.image_url}
                  alt={b.title || `Banner ${idx + 1}`}
                  className="w-full h-full object-cover object-center"
                />
                {b.show_text && (b.title || b.subtitle) && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#1F1F1F]/80 via-[#1F1F1F]/35 to-transparent flex flex-col justify-center p-3.5 text-white">
                    <p className="text-sm font-black uppercase leading-tight">{b.title}</p>
                    {b.subtitle && <p className="text-[11px] text-white/90">{b.subtitle}</p>}
                  </div>
                )}
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#1F1F1F]/90 text-white text-[10px] font-extrabold border border-zinc-700">
                  Slide <span className="text-[#2ECC71]">#{idx + 1}</span>
                </span>
              </div>

              <div className="p-3 flex items-center justify-between gap-2 border-t border-zinc-100">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleBannerField(b.id, 'show_text', b.show_text)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                      b.show_text
                        ? 'bg-[#2ECC71]/15 text-[#1F1F1F] border-[#2ECC71]/40'
                        : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                    }`}
                  >
                    {b.show_text ? 'Teks: ON' : 'Teks: OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBannerField(b.id, 'is_active', b.is_active)}
                    title={b.is_active ? 'Sembunyikan Banner' : 'Tampilkan Banner'}
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-[#1F1F1F] cursor-pointer"
                  >
                    {b.is_active ? (
                      <Eye className="w-3.5 h-3.5 text-[#2ECC71]" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOrder(idx, -1)}
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-30 text-[#1F1F1F] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1}
                    onClick={() => moveOrder(idx, 1)}
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-30 text-[#1F1F1F] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b.id)}
                    className="p-1.5 rounded-lg bg-[#E60023]/10 hover:bg-[#E60023]/20 text-[#E60023] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}