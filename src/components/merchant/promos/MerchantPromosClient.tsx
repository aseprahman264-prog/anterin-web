'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import { Tag, TicketPercent, CheckCircle2 } from 'lucide-react';
import PromoTemplatesStrip, { PromoTemplate } from './PromoTemplatesStrip';
import PromoFormCard from './PromoFormCard';
import PromoListCard, { StorePromo } from './PromoListCard';

function createUniqueSuffix(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'promo';
}

export default function MerchantPromosClient() {
  const formSectionRef = useRef<HTMLDivElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [merchantId, setMerchantId] = useState<string>('');

  const [templates, setTemplates] = useState<PromoTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [promos, setPromos] = useState<StorePromo[]>([]);
  const [editingPromoId, setEditingPromoId] = useState<string | null>(null);
  const [existingBannerUrl, setExistingBannerUrl] = useState<string | null>(null);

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

      const [merchantRes, templatesRes] = await Promise.all([
        supabase
          .from('merchants')
          .select('id, promos')
          .eq('owner_id', user.id)
          .maybeSingle(),
        supabase
          .from('promo_templates')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      if (merchantRes.data) {
        setMerchantId(merchantRes.data.id);
        if (Array.isArray(merchantRes.data.promos)) {
          setPromos(merchantRes.data.promos);
        }
      }

      if (!templatesRes.error && Array.isArray(templatesRes.data)) {
        setTemplates(templatesRes.data);
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setEditingPromoId(null);
    setSelectedTemplateId(null);
    setExistingBannerUrl(null);
    setPromoTitle('');
    setPromoCode('');
    setPromoType('percent');
    setPromoValue('');
    setPromoMinOrder('15000');
    setPromoBannerFile(null);
    setPromoBannerPreview(null);
  };

  const handleApplyTemplate = (tpl: PromoTemplate) => {
    const randomTwoDigits = Math.floor(10 + Math.random() * 90);
    setEditingPromoId(null);
    setSelectedTemplateId(tpl.id);
    setPromoTitle(tpl.title);
    setPromoCode(`${tpl.suggested_code}${randomTwoDigits}`);
    setPromoType(tpl.discount_type);
    setPromoValue(String(tpl.discount_value));
    setPromoMinOrder(String(tpl.min_order ?? 0));
    setPromoBannerFile(null);
    setExistingBannerUrl(tpl.banner_url || null);
    setPromoBannerPreview(tpl.banner_url || null);

    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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

  const handleStartEdit = (promo: StorePromo) => {
    setEditingPromoId(promo.id);
    setSelectedTemplateId(null);
    setPromoTitle(promo.title);
    setPromoCode(promo.code);
    setPromoType(promo.discount_type);
    setPromoValue(String(promo.discount_value));
    setPromoMinOrder(String(promo.min_order ?? 0));
    setPromoBannerFile(null);
    setExistingBannerUrl(promo.banner_url || null);
    setPromoBannerPreview(promo.banner_url || null);

    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSavePromo = async (e: React.FormEvent) => {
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
      let finalBannerUrl: string | null = existingBannerUrl;
      if (promoBannerFile && merchantId) {
        finalBannerUrl = await uploadBannerToStorage(promoBannerFile);
      } else if (!promoBannerPreview) {
        finalBannerUrl = null;
      }

      const cleanCode = promoCode.trim().toUpperCase().replace(/\s+/g, '');

      let next: StorePromo[];
      if (editingPromoId) {
        next = promos.map((p) =>
          p.id === editingPromoId
            ? {
                ...p,
                title: promoTitle.trim(),
                code: cleanCode,
                discount_type: promoType,
                discount_value: val,
                min_order: Number(promoMinOrder) || 0,
                banner_url: finalBannerUrl,
              }
            : p
        );
      } else {
        const newItem: StorePromo = {
          id: `promo-${createUniqueSuffix()}`,
          title: promoTitle.trim(),
          code: cleanCode,
          discount_type: promoType,
          discount_value: val,
          min_order: Number(promoMinOrder) || 0,
          banner_url: finalBannerUrl,
          is_active: true,
        };
        next = [newItem, ...promos];
      }

      setPromos(next);
      resetForm();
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
        if (editingPromoId === id) {
          resetForm();
        }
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
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center justify-between gap-3 overflow-hidden">
        <Tag
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
              Promo &amp; Voucher Toko
            </h1>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5 flex items-center gap-1.5">
              <TicketPercent className="w-3.5 h-3.5 text-[#00AA13] shrink-0" />
              <span>
                Pilih template voucher resmi ANTERiN atau unggah desain banner promo sendiri
              </span>
            </p>
          </div>
        </div>

        {savedNotice && (
          <span className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00AA13] text-white text-xs font-extrabold shadow-xs shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tersimpan</span>
          </span>
        )}
      </div>

      {/* Galeri Template Voucher Resmi dari Admin */}
      <PromoTemplatesStrip
        templates={templates}
        selectedTemplateId={selectedTemplateId}
        onApplyTemplate={handleApplyTemplate}
      />

      {/* Form Buat / Edit Promo */}
      <div ref={formSectionRef}>
        <PromoFormCard
          saving={saving}
          isEditing={Boolean(editingPromoId)}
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
            setExistingBannerUrl(null);
          }}
          onCancelEdit={resetForm}
          onSubmit={handleSavePromo}
        />
      </div>

      {/* Daftar Promo Aktif Toko */}
      <PromoListCard
        promos={promos}
        editingPromoId={editingPromoId}
        onToggleActive={handleToggleActive}
        onEdit={handleStartEdit}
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