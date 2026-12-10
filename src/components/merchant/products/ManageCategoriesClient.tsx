'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ArrowLeft,
  FolderPlus,
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
  Layers,
} from 'lucide-react';
import { getCategoryStyle } from './productCatalogHelpers';

export default function ManageCategoriesClient() {
  const [merchantId, setMerchantId] = useState<string>('');
  const [categories, setCategories] = useState<string[]>([
    'Makanan Berat',
    'Minuman',
    'Cemilan',
  ]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    cancelText?: string;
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

  const loadCategories = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, menu_categories')
      .eq('owner_id', user.id)
      .single();

    if (mData) {
      setMerchantId(mData.id);
      if (Array.isArray(mData.menu_categories) && mData.menu_categories.length > 0) {
        setCategories(mData.menu_categories);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadCategories();
    })();
    return () => {
      active = false;
    };
  }, [loadCategories]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategory.trim();
    if (!clean || !merchantId) return;

    if (categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Kategori Sudah Ada',
        message: `Kategori "${clean}" sudah terdaftar di etalase toko kamu.`,
        confirmText: 'OK',
        onConfirm: closeModal,
      });
      return;
    }

    const next = [...categories, clean];
    setSaving(true);
    const { error } = await supabase
      .from('merchants')
      .update({ menu_categories: next })
      .eq('id', merchantId);
    setSaving(false);

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menambah Kategori',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      setCategories(next);
      setNewCategory('');
    }
  };

  const confirmRemoveCategory = (cat: string) => {
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Hapus Kategori?',
      message: `Kategori "${cat}" akan dihapus dari daftar etalase toko.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        if (!merchantId) return;
        const next = categories.filter((c) => c !== cat);
        setSaving(true);
        const { error } = await supabase
          .from('merchants')
          .update({ menu_categories: next })
          .eq('id', merchantId);
        setSaving(false);

        if (!error) {
          setCategories(next);
        }
      },
    });
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat kategori menu..." />;
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center gap-3 overflow-hidden">
        <FolderPlus
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <Link
          href="/merchant/products"
          className="relative z-10 p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-[#1F1F1F] hover:border-zinc-400 hover:bg-zinc-100 transition shrink-0"
          title="Kembali ke Katalog Menu"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <FolderPlus className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Kelola Kategori Menu
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 shadow-2xs tabular-nums">
                {categories.length}
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Kelompokkan daftar menu di etalase tokomu
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-2xs space-y-4">
        <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            placeholder="Kategori baru (misal: Paket Hemat)..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 px-4 py-3 border border-zinc-200 rounded-2xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
          <button
            type="submit"
            disabled={saving || !newCategory.trim()}
            className="px-5 py-3 bg-[#00AA13] hover:bg-[#00880F] text-white text-xs sm:text-sm font-extrabold rounded-2xl flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer shrink-0 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Tambah Kategori</span>
          </button>
        </form>

        <div className="pt-2 border-t border-zinc-100 space-y-2.5">
          <p className="text-xs font-extrabold text-[#1F1F1F] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#00AA13]" />
            <span>Daftar Kategori Aktif ({categories.length})</span>
          </p>

          {categories.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">
              Belum ada kategori. Tambahkan kategori pertama di atas.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categories.map((cat, idx) => {
                const style = getCategoryStyle(cat, idx);
                const CatIcon = style.Icon;
                return (
                  <div
                    key={cat}
                    className={`flex items-center justify-between gap-2 pl-3.5 pr-2.5 py-2.5 rounded-2xl border text-xs font-extrabold ${style.idle}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CatIcon className={`w-4 h-4 shrink-0 ${style.iconColor}`} />
                      <span className="truncate">{cat}</span>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => confirmRemoveCategory(cat)}
                      className="w-8 h-8 rounded-xl bg-white/90 hover:bg-[#E60023] text-zinc-500 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0 shadow-2xs"
                      title="Hapus kategori"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-2.5 text-xs text-sky-900">
          <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <p className="font-semibold leading-relaxed">
            Kategori di atas langsung tampil sebagai filter di halaman Katalog Menu dan pilihan
            saat menambah atau mengedit produk.
          </p>
        </div>
      </div>

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}