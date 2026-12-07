'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
  Loader2,
  Layers,
  CheckCircle2,
} from 'lucide-react';

interface AuthSlide {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export default function AuthSlidesManager() {
  const [slides, setSlides] = useState<AuthSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const refreshSlides = async () => {
    const { data, error } = await supabase
      .from('auth_slides')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      alert('Gagal memuat slide dari Supabase: ' + error.message);
    }
    if (data) setSlides(data as AuthSlide[]);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    const initSlides = async () => {
      const { data, error } = await supabase
        .from('auth_slides')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!isMounted) return;
      if (error) {
        alert('Gagal memuat slide dari Supabase: ' + error.message);
      }
      if (data) setSlides(data as AuthSlide[]);
      setLoading(false);
    };

    initSlides();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleFieldChange = (
    id: string,
    field: keyof AuthSlide,
    value: string | number | boolean | null
  ) => {
    setSlides((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleUploadImage = async (slideId: string, file: File | null) => {
    if (!file) return;
    setUploadingId(slideId);

    const localPreview = URL.createObjectURL(file);
    handleFieldChange(slideId, 'image_url', localPreview);

    try {
      const ext = file.name.split('.').pop();
      const filePath = `auth-slides/${slideId}-${Date.now()}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (upErr) throw new Error(`Gagal upload ke Storage: ${upErr.message}`);

      const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const publicUrl = pubData.publicUrl;

      const { data: updatedRows, error: dbErr } = await supabase
        .from('auth_slides')
        .update({ image_url: publicUrl })
        .eq('id', slideId)
        .select();

      if (dbErr) throw new Error(`Gagal update database: ${dbErr.message}`);
      if (!updatedRows || updatedRows.length === 0) {
        throw new Error(
          'Database menolak perubahan (0 baris terupdate). Pastikan SQL Policy auth_slides sudah dijalankan!'
        );
      }

      handleFieldChange(slideId, 'image_url', publicUrl);
      setSavedId(slideId);
      setTimeout(() => setSavedId(null), 2500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal upload gambar slide');
      await refreshSlides();
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveSlide = async (slide: AuthSlide) => {
    setSavingId(slide.id);
    try {
      const payload: Partial<AuthSlide> = {
        title: slide.title,
        description: slide.description,
        sort_order: Number(slide.sort_order) || 1,
        is_active: slide.is_active ?? true,
      };

      if (slide.image_url && !slide.image_url.startsWith('blob:')) {
        payload.image_url = slide.image_url;
      }

      const { data: updatedRows, error } = await supabase
        .from('auth_slides')
        .update(payload)
        .eq('id', slide.id)
        .select();

      if (error) throw new Error(`Gagal menyimpan: ${error.message}`);
      if (!updatedRows || updatedRows.length === 0) {
        throw new Error(
          'Perubahan tidak tersimpan (terblokir RLS). Jalankan SQL Policy auth_slides terlebih dahulu.'
        );
      }

      setSavedId(slide.id);
      setTimeout(() => setSavedId(null), 2500);
      await refreshSlides();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menyimpan perubahan slide');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddSlide = async () => {
    const { data, error } = await supabase
      .from('auth_slides')
      .insert({
        title: 'Judul Slide Baru',
        description: 'Tulis deskripsi singkat layanan atau promo di sini.',
        sort_order: slides.length + 1,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      alert('Gagal menambah slide: ' + error.message);
      return;
    }
    if (data) setSlides((prev) => [...prev, data as AuthSlide]);
  };

  const handleDeleteSlide = async (id: string) => {
    if (!confirm('Hapus slide ini?')) return;
    const { error } = await supabase.from('auth_slides').delete().eq('id', id);
    if (error) {
      alert('Gagal menghapus slide: ' + error.message);
      return;
    }
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center gap-2 text-xs font-bold text-[#1F1F1F]">
        <Loader2 className="w-5 h-5 text-[#E60023] animate-spin" /> Memuat pengaturan slide...
      </div>
    );
  }

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
        <div>
          <h3 className="font-extrabold text-base text-[#1F1F1F] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#E60023]" /> Slide Welcome Halaman Masuk (/auth)
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Atur gambar ilustrasi (disarankan PNG transparan / rasio 16:10) dan teks sambutan aplikasi
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddSlide}
          className="px-4 py-2 rounded-xl bg-[#E60023] hover:opacity-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#E60023]/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Tambah Slide
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 flex flex-col justify-between space-y-3"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#1F1F1F] text-white">
                  Slide <span className="text-[#2ECC71]">#{idx + 1}</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteSlide(slide.id)}
                  className="text-[#E60023] hover:bg-[#E60023]/10 rounded-lg p-1 transition cursor-pointer"
                  title="Hapus Slide"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Preview & Upload Gambar */}
              <label className="block relative w-full h-36 rounded-2xl overflow-hidden border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-[#1F1F1F] cursor-pointer group transition">
                {slide.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={slide.image_url}
                    alt={slide.title}
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/80 p-3 text-center">
                    <ImageIcon className="w-7 h-7 mb-1 text-[#2ECC71]" />
                    <span className="text-[11px] font-bold">Upload Gambar Ilustrasi</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-[#1F1F1F]/75 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-extrabold gap-1.5">
                  {uploadingId === slide.id ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#2ECC71]" />
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-[#E60023]" /> Ganti Gambar
                    </>
                  )}
                </div>

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadImage(slide.id, e.target.files?.[0] || null)}
                />
              </label>

              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">Judul Slide</label>
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) => handleFieldChange(slide.id, 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">Deskripsi</label>
                <textarea
                  rows={3}
                  value={slide.description}
                  onChange={(e) => handleFieldChange(slide.id, 'description', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-2 border-t border-zinc-200">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-zinc-500">Urutan:</span>
                <input
                  type="number"
                  min={1}
                  value={slide.sort_order}
                  onChange={(e) => handleFieldChange(slide.id, 'sort_order', e.target.value)}
                  className="w-12 px-2 py-1 rounded-lg border border-zinc-200 bg-white text-xs font-bold text-[#1F1F1F] text-center focus:outline-none focus:border-[#E60023]"
                />
              </div>

              <button
                type="button"
                disabled={savingId === slide.id || uploadingId === slide.id}
                onClick={() => handleSaveSlide(slide)}
                className={`px-3.5 py-1.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  savedId === slide.id
                    ? 'bg-[#2ECC71]'
                    : 'bg-[#1F1F1F] hover:bg-[#E60023]'
                }`}
              >
                {savingId === slide.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : savedId === slide.id ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{savedId === slide.id ? 'Tersimpan!' : 'Simpan'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}