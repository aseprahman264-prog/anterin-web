'use client';

import { useState } from 'react';
import { X, FolderPlus, Plus, Trash2, AlertCircle, Loader2 } from 'lucide-react';
import { getCategoryStyle } from './productCatalogHelpers';

interface ManageCategoriesModalProps {
  isOpen: boolean;
  categories: string[];
  saving: boolean;
  onClose: () => void;
  onAddCategory: (newCat: string) => Promise<void>;
  onRemoveCategory: (cat: string) => Promise<void>;
}

export default function ManageCategoriesModal({
  isOpen,
  categories,
  saving,
  onClose,
  onAddCategory,
  onRemoveCategory,
}: ManageCategoriesModalProps) {
  const [newCategory, setNewCategory] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategory.trim();
    if (!clean) return;
    await onAddCategory(clean);
    setNewCategory('');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1F1F1F]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200"
      >
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
              <FolderPlus className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#1F1F1F]">
                Kelola Kategori Menu
              </h3>
              <p className="text-[11px] text-zinc-500">
                Kelompokkan daftar menu di etalase tokomu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="Kategori baru (misal: Paket Hemat)..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer shrink-0 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>Tambah</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto">
            {categories.map((cat, idx) => {
              const style = getCategoryStyle(cat, idx);
              const CatIcon = style.Icon;
              return (
                <div
                  key={cat}
                  className={`inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-2xl border text-xs font-extrabold ${style.idle}`}
                >
                  <CatIcon className={`w-3.5 h-3.5 ${style.iconColor}`} />
                  <span>{cat}</span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void onRemoveCategory(cat)}
                    className="w-6 h-6 rounded-lg bg-white/80 hover:bg-[#E60023] text-zinc-500 hover:text-white flex items-center justify-center transition cursor-pointer"
                    title="Hapus kategori"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-2 text-[11px] text-sky-900">
            <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <p className="font-semibold">
              Kategori di atas langsung tampil sebagai filter di katalog toko dan pilihan saat
              menambah menu baru.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}