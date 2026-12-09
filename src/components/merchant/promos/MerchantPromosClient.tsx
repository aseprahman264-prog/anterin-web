'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import { Tag, Sparkles, CheckCircle2 } from 'lucide-react';
import PromoFormCard from './PromoFormCard';
import PromoListCard, { StorePromo } from './PromoListCard';

function createUniqueSuffix(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function MerchantPromosClient() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [merchantId, setMerchantId] = useState<string>('');

  const [promos, setPromos] = useState<StorePromo[]>([]);
  const [promoTitle, setPromoTitle] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoValue, setPromoValue] = useState('');
  const [promoMinOrder, setPromoMinOrder] = useState('15000');
  const [promoBannerFile, setPromoBannerFile] = useState<File | null>(null);
  const [promoBannerPreview, setPromoBannerPreview] = useState<string | null>(null);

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
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let active = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('merchants')
        .select('id, promos')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!active) return;

      if (data) {
        setMerchantId(data.id);
        if (Array.isArray(data.promos)) {
          setPromos(data.promos);
        }
      }
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const uploadBannerToStorage = async (file: File): Promise<string> => {
    const ext = file.name.split('.').pop();
    const filePath = `promos/${merchantId}-${createUniqueSuffix()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from('products')
      .upload(filePath, file, { upsert: true });

    if (upErr) {
      const { error: fallbackErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });
      if (fallbackErr) throw fallbackErr;

      const { data: pubAv } = supabase.storage.from('avatars').getPublicUrl(filePath);
      return pubAv.publicUrl;
    }

    const { data: pubProd } = supabase.storage.from('products').getPublicUrl(filePath);
    return pubProd.publicUrl;
  };

  const persistPromos = async (nextPromos: StorePromo[]) => {
    if (!merchantId) return;
    setSaving(true);
    setSavedNotice(false);

    const { error } = await supabase
      .from('merchants')
      .update({ promos: nextPromos })
      .eq('id', merchantId);

    setSaving(false);
    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Promo',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  const handleSelectBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Banner Terlalu Besar',
        message: 'Ukuran desain promo maksimal 2 MB agar tampil cepat di aplikasi pembeli.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setPromoBannerFile(file);
    setPromoBannerPreview(URL.createObjectURL(file));
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(promoValue);
    if (!promoTitle.trim() || !promoCode.trim() || isNaN(val) || val <= 0) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Data Promo Belum Lengkap',
        message: 'Isi nama promo, kode voucher, dan nominal diskon dengan benar.',
        confirmText: 'Perbaiki',
        onConfirm: closeModal,
      });
      return;
    }

    if (promoType === 'percent' && val > 90) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Persentase Terlalu Besar',
        message: 'Diskon persentase maksimal 90%.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setSaving(true);
    try {
      let uploadedBannerUrl: string | null = null;
      if (promoBannerFile && merchantId) {
        uploadedBannerUrl = await uploadBannerToStorage(promoBannerFile);
      }

      const newItem: StorePromo = {
        id: `promo-${createUniqueSuffix()}`,
        title: promoTitle.trim(),
        code: promoCode.trim().toUpperCase().replace(/\s+/g, ''),
        discount_type: promoType,
        discount_value: val,
        min_order: Number(promoMinOrder) || 0,
        banner_url: uploadedBannerUrl,
        is_active: true,
      };

      const next = [newItem, ...promos];
      setPromos(next);
      setPromoTitle('');
      setPromoCode('');
      setPromoValue('');
      setPromoBannerFile(null);
      setPromoBannerPreview(null);
      await persistPromos(next);
    } catch (err: unknown) {
      setSaving(false);
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah banner promo.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengunggah Desain Promo',
        message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    }
  };

  const handleToggleActive = async (id: string) => {
    const next = promos.map((p) => (p.id === id ? { ...p, is_active: !p.is_active } : p));
    setPromos(next);
    await persistPromos(next);
  };

  const handleDeletePromo = (id: string, title: string) => {
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Hapus Promo?',
      message: `Promo "${title}" akan dihapus dari toko kamu.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        const next = promos.filter((p) => p.id !== id);
        setPromos(next);
        await persistPromos(next);
      },
    });
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat promo toko..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman dalam Card Container */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-[#1F1F1F] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E60023] to-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Tag className="w-4 h-4" />
            </span>
            <span className="truncate">Promo &amp; Voucher Toko</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="line-clamp-1">
              Buat kode voucher diskon dan unggah poster promo untuk menarik pelanggan
            </span>
          </p>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2ECC71] text-white text-xs font-extrabold shadow-xs shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tersimpan</span>
          </span>
        )}
      </div>

      <PromoFormCard
        saving={saving}
        promoTitle={promoTitle}
        promoCode={promoCode}
        promoType={promoType}
        promoValue={promoValue}
        promoMinOrder={promoMinOrder}
        promoBannerPreview={promoBannerPreview}
        onChangeTitle={setPromoTitle}
        onChangeCode={setPromoCode}
        onChangeType={setPromoType}
        onChangeValue={setPromoValue}
        onChangeMinOrder={setPromoMinOrder}
        onSelectBanner={handleSelectBanner}
        onClearBanner={() => {
          setPromoBannerFile(null);
          setPromoBannerPreview(null);
        }}
        onSubmit={handleAddPromo}
      />

      <PromoListCard
        promos={promos}
        onToggleActive={handleToggleActive}
        onDelete={handleDeletePromo}
      />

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