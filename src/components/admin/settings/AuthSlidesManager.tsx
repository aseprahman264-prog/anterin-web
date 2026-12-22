'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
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

  const refreshSlides = async () => {
    const { data, error } = await supabase
      .from('auth_slides')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Memuat Slide',
        message: `Gagal memuat slide dari Supabase: ${error.message}`,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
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
        setModal({
          isOpen: true,
          variant: 'danger',
          title: 'Gagal Memuat Slide',
          message: `Gagal memuat slide dari Supabase: ${error.message}`,
          confirmText: 'Tutup',
          onConfirm: closeModal,
        });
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
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Upload Gambar Slide',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah gambar.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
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

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Slide Welcome Disimpan!',
        message: `Perubahan konten dan urutan untuk "${slide.title}" berhasil diperbarui.`,
        detailBadge: `Urutan Slide #${payload.sort_order}`,
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menyimpan Slide',
        message: err instanceof Error ? err.message : 'Gagal menyimpan perubahan slide.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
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
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menambah Slide',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
      return;
    }
    if (data) {
      setSlides((prev) => [...prev, data as AuthSlide]);
    }
  };

  const handleDeleteSlide = (slide: AuthSlide) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Slide Welcome?',
      message: `Slide "${slide.title}" akan dihapus secara permanen dari halaman masuk (/auth).`,
      confirmText: 'Ya, Hapus Slide',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        const { error } = await supabase.from('auth_slides').delete().eq('id', slide.id);
        if (error) {
          setModal({
            isOpen: true,
            variant: 'danger',
            title: 'Gagal Menghapus Slide',
            message: error.message,
            confirmText: 'Tutup',
            onConfirm: closeModal,
          });
          return;
        }
        setSlides((prev) => prev.filter((s) => s.id !== slide.id));
      },
    });
  };

  if (loading) {
    return null;
  }

  return (
    <>
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5">
        {/* Header Form */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#D97706] text-white shadow-2xs flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800">
                Slide Welcome Halaman Masuk (/auth)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Atur gambar ilustrasi (disarankan PNG transparan / rasio 16:10) dan teks sambutan aplikasi.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddSlide}
            className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#BD6605] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#D97706]/25 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Slide</span>
          </button>
        </div>

        {/* Grid Kartu Slide */}
        {slides.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-2">
            <p className="text-xs font-extrabold text-slate-700">Belum ada slide welcome aktif</p>
            <p className="text-[11px] text-slate-500">
              Klik tombol &ldquo;Tambah Slide&rdquo; di pojok kanan atas untuk menambahkan tampilan carousel baru.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 flex flex-col justify-between space-y-3.5"
              >
                <div className="space-y-3">
                  {/* Baris Atas Kartu */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 text-[#B45309] border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                      <span>Slide #{idx + 1}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteSlide(slide)}
                      className="text-[#CC001F] hover:bg-[#CC001F] hover:text-white bg-rose-50 border border-rose-200 hover:border-[#CC001F] rounded-lg p-1.5 transition cursor-pointer"
                      title="Hapus Slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Preview & Upload Gambar Proporsional 16:10 */}
                  <label className="block relative w-full aspect-[16/10] rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 hover:border-[#D97706] bg-white cursor-pointer group transition shadow-2xs">
                    {slide.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slide.image_url}
                        alt={slide.title}
                        className="w-full h-full object-contain p-2.5"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 p-3 text-center bg-amber-50/40">
                        <span className="w-9 h-9 rounded-xl bg-amber-100 text-[#D97706] flex items-center justify-center mb-1.5">
                          <ImageIcon className="w-5 h-5" />
                        </span>
                        <span className="text-[11px] font-extrabold text-slate-800">
                          Upload Gambar Ilustrasi
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5">
                          Rasio 16:10 • PNG / WebP
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-slate-800/75 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-extrabold gap-1.5">
                      {uploadingId === slide.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-amber-300" />
                          <span>Ganti Gambar</span>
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

                  {/* Judul Slide */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                      Judul Slide
                    </label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => handleFieldChange(slide.id, 'title', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-800 focus:outline-none focus:border-[#D97706]"
                    />
                  </div>

                  {/* Deskripsi Slide */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                      Deskripsi
                    </label>
                    <textarea
                      rows={3}
                      value={slide.description}
                      onChange={(e) => handleFieldChange(slide.id, 'description', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-600 focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                </div>

                {/* Urutan & Tombol Simpan */}
                <div className="pt-2.5 flex items-center justify-between gap-2 border-t border-slate-200/80">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold text-slate-500">Urutan:</span>
                    <input
                      type="number"
                      min={1}
                      value={slide.sort_order}
                      onChange={(e) => handleFieldChange(slide.id, 'sort_order', e.target.value)}
                      className="w-12 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-extrabold text-slate-800 text-center focus:outline-none focus:border-[#D97706]"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingId === slide.id || uploadingId === slide.id}
                    onClick={() => handleSaveSlide(slide)}
                    className={`px-3.5 py-1.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs transition cursor-pointer disabled:opacity-50 ${
                      savedId === slide.id
                        ? 'bg-[#009E19]'
                        : 'bg-[#009E19] hover:bg-[#008A15]'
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
        )}
      </div>

      {/* Modal Konfirmasi & Notifikasi */}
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