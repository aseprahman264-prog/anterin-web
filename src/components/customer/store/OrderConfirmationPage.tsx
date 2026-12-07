'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Store,
  Clock,
  Plus,
  Minus,
  Utensils,
  Bike,
  TicketPercent,
  Wallet,
  Banknote,
  FileText,
  CheckCircle2,
  Loader2,
  HeartHandshake,
} from 'lucide-react';
import type { StoreTabProduct } from '@/components/customer/store/StoreForYouTab';

export interface CartItemEntry {
  product: StoreTabProduct;
  quantity: number;
  note?: string;
}

interface OrderConfirmationPageProps {
  merchant: {
    id: string;
    store_name: string;
    address?: string | null;
    prep_time_minutes?: number | null;
  };
  cart: CartItemEntry[];
  orderMode: 'delivery' | 'pickup';
  onChangeOrderMode: (mode: 'delivery' | 'pickup') => void;
  baseDeliveryFee: number;
  serviceFee?: number;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress: string;
  onChangeDeliveryAddress: (val: string) => void;
  orderNotes: string;
  onChangeOrderNotes: (val: string) => void;
  paymentMethod: 'cod' | 'transfer';
  onChangePaymentMethod: (method: 'cod' | 'transfer') => void;
  submitting: boolean;
  onUpdateQty: (productId: string, delta: number) => void;
  onBack: () => void;
  onSubmitOrder: (options: {
    finalDeliveryFee: number;
    tipAmount: number;
    speedLabel: string;
    addressDetail: string;
  }) => void;
}

export default function OrderConfirmationPage({
  merchant,
  cart,
  orderMode,
  onChangeOrderMode,
  baseDeliveryFee,
  serviceFee = 2000,
  customerName,
  customerPhone,
  deliveryAddress,
  onChangeDeliveryAddress,
  orderNotes,
  onChangeOrderNotes,
  paymentMethod,
  onChangePaymentMethod,
  submitting,
  onUpdateQty,
  onBack,
  onSubmitOrder,
}: OrderConfirmationPageProps) {
  const [addressDetail, setAddressDetail] = useState('');
  const [showAddressDetailInput, setShowAddressDetailInput] = useState(false);
  const [deliverySpeed, setDeliverySpeed] = useState<'priority' | 'standard' | 'saver'>('standard');
  const [selectedTip, setSelectedTip] = useState<number>(0);
  const [customTipInput, setCustomTipInput] = useState('');
  const [showCustomTip, setShowCustomTip] = useState(false);

  const prepMinutes = Number(merchant.prep_time_minutes || 15);

  const speedOptions = [
    {
      id: 'priority' as const,
      label: 'Prioritas',
      eta: `< ${prepMinutes + 5} menit`,
      desc: 'Langsung diantar tanpa mampir',
      fee: baseDeliveryFee + 3000,
    },
    {
      id: 'standard' as const,
      label: 'Standar',
      eta: `${prepMinutes}–${prepMinutes + 10} menit`,
      desc: 'Waktu pengantaran reguler',
      fee: baseDeliveryFee,
    },
    {
      id: 'saver' as const,
      label: 'Hemat',
      eta: `> ${prepMinutes + 15} menit`,
      desc: 'Ongkir lebih hemat',
      fee: Math.max(0, baseDeliveryFee - 2000),
    },
  ];

  const activeSpeedObj =
    speedOptions.find((s) => s.id === deliverySpeed) || speedOptions[1];

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalMenuCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const finalDeliveryFee = orderMode === 'delivery' ? activeSpeedObj.fee : 0;
  const effectiveTip =
    orderMode === 'delivery'
      ? showCustomTip
        ? Math.max(0, Number(customTipInput) || 0)
        : selectedTip
      : 0;

  const grandTotal = subtotal + finalDeliveryFee + serviceFee + effectiveTip;

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderMode === 'delivery' && !deliveryAddress.trim()) return;
    onSubmitOrder({
      finalDeliveryFee,
      tipAmount: effectiveTip,
      speedLabel: activeSpeedObj.label,
      addressDetail: addressDetail.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] pb-32 animate-page-enter">
      <form onSubmit={handleConfirmSubmit} className="max-w-2xl mx-auto">
        {/* 1. HEADER HALAMAN PENUH */}
        <header className="sticky top-0 z-30 bg-white px-4 py-3 flex items-center gap-3 border-b border-zinc-200/80">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Toko"
            className="w-9 h-9 rounded-full hover:bg-zinc-100 text-[#E60023] flex items-center justify-center cursor-pointer transition shrink-0"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.3]" />
          </button>
          <h1 className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">
            Konfirmasi Pesanan
          </h1>
        </header>

        {/* 2. SWITCH TAB: ANTERIN vs PICKUP */}
        <div className="bg-white px-4 py-2.5 border-b border-zinc-200/70">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-100 border border-zinc-200/70">
            <button
              type="button"
              onClick={() => onChangeOrderMode('delivery')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                orderMode === 'delivery'
                  ? 'bg-white text-[#E60023] shadow-2xs border border-zinc-200/70'
                  : 'text-zinc-600 hover:text-[#1F1F1F]'
              }`}
            >
              Anterin
            </button>
            <button
              type="button"
              onClick={() => onChangeOrderMode('pickup')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                orderMode === 'pickup'
                  ? 'bg-white text-[#E60023] shadow-2xs border border-zinc-200/70'
                  : 'text-zinc-600 hover:text-[#1F1F1F]'
              }`}
            >
              Pickup
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-4 space-y-3">
          {/* 3. KARTU LOKASI (MODE ANTERIN vs MODE PICKUP) */}
          {orderMode === 'delivery' ? (
            <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 space-y-3 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E60023] shrink-0 mt-1" />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <label className="block text-[11px] font-bold text-zinc-500">
                    Alamat Pengantaran
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => onChangeDeliveryAddress(e.target.value)}
                    placeholder="Masukkan alamat lengkap tujuan pengantaran..."
                    className="w-full text-xs sm:text-sm font-extrabold text-[#1F1F1F] bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#E60023] resize-none"
                  />
                  {(customerName || customerPhone) && (
                    <p className="text-[11px] text-zinc-500 font-medium">
                      {customerName || 'Pelanggan'}
                      {customerPhone ? ` | ${customerPhone}` : ''}
                    </p>
                  )}
                </div>
              </div>

              {/* Rincian Patokan Alamat */}
              {showAddressDetailInput ? (
                <div className="pt-2 border-t border-zinc-100">
                  <input
                    type="text"
                    value={addressDetail}
                    onChange={(e) => setAddressDetail(e.target.value)}
                    placeholder="Contoh: Rumah pagar hitam sebelah warung..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAddressDetailInput(true)}
                  className="w-full pt-2 border-t border-zinc-100 flex items-center justify-between text-xs cursor-pointer"
                >
                  <span className="text-zinc-500">
                    Tambahkan rincian alamat (Cth. Blok, No. Rumah)
                  </span>
                  <span className="font-extrabold text-[#2563EB]">Tambah</span>
                </button>
              )}

              {/* Pilihan Kecepatan Pengiriman Anterin */}
              <div className="pt-2.5 border-t border-zinc-100 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1F1F1F]">
                  <Bike className="w-4 h-4 text-[#2ECC71]" />
                  <span>Opsi Pengiriman Anterin</span>
                </div>

                <div className="space-y-2">
                  {speedOptions.map((opt) => {
                    const selected = deliverySpeed === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliverySpeed(opt.id)}
                        className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                          selected
                            ? 'border-[#E60023] bg-[#FFF5F6]/60'
                            : 'border-zinc-200/80 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-xs font-extrabold ${
                              selected ? 'text-[#E60023]' : 'text-[#1F1F1F]'
                            }`}
                          >
                            {opt.label} • {opt.eta}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">{opt.desc}</p>
                        </div>
                        <span className="text-xs font-extrabold text-[#1F1F1F] shrink-0">
                          {opt.fee === 0
                            ? 'Gratis'
                            : `Rp${opt.fee.toLocaleString('id-ID')}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* KARTU LOKASI TOKO UNTUK MODE PICKUP */
            <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 space-y-3 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E60023] shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h2 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
                    {merchant.store_name}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-zinc-500 leading-relaxed mt-0.5">
                    {merchant.address || 'Alamat lengkap toko mitra Anterin'}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-[#1F1F1F]">
                  <Clock className="w-4 h-4 text-[#2ECC71]" />
                  Ambil Sendiri (Pickup)
                </span>
                <span className="font-extrabold text-[#E60023]">
                  Siap dalam ±{prepMinutes} menit
                </span>
              </div>
            </div>
          )}

          {/* 4. DAFTAR ITEM PESANAN + TOMBOL TAMBAH PESANAN */}
          <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Store className="w-4 h-4 text-[#E60023] shrink-0" />
                <h3 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                  {merchant.store_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="text-xs font-extrabold text-[#2563EB] hover:underline shrink-0 cursor-pointer"
              >
                + Tambah Pesanan
              </button>
            </div>

            <div className="divide-y divide-zinc-100">
              {cart.map((item) => (
                <div key={item.product.id} className="py-3 first:pt-1 last:pb-1 flex gap-3">
                  <div className="w-15 h-15 rounded-xl bg-[#FFF5F6] overflow-hidden shrink-0 border border-zinc-200/70">
                    {item.product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#E60023]/35">
                        <Utensils className="w-5 h-5" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] line-clamp-1">
                        {item.product.name}
                      </p>
                      {item.note && (
                        <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">
                          Catatan: {item.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs sm:text-sm font-extrabold text-[#E60023]">
                        Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, -1)}
                          className="w-6 h-6 rounded-md border border-zinc-300 text-zinc-700 hover:border-[#E60023] hover:text-[#E60023] flex items-center justify-center cursor-pointer transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-extrabold text-[#1F1F1F] min-w-[16px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, 1)}
                          className="w-6 h-6 rounded-md bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center cursor-pointer transition"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Catatan Tambahan */}
            <div className="pt-2.5 border-t border-zinc-100 space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
                <FileText className="w-3.5 h-3.5 text-zinc-400" />
                <span>Catatan Tambahan</span>
              </label>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => onChangeOrderNotes(e.target.value)}
                placeholder="Tinggalkan catatan untuk penjual (opsional)..."
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />
            </div>

            <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
              <span className="text-zinc-500 font-semibold">
                Total {totalMenuCount} Menu:
              </span>
              <span className="text-sm font-extrabold text-[#E60023]">
                Rp{subtotal.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* 5. BANNER VOUCHER / PROMO ANTERIN */}
          <div className="bg-white rounded-2xl p-3.5 border border-zinc-200/80 flex items-center justify-between gap-2 shadow-2xs">
            <div className="flex items-center gap-2">
              <TicketPercent className="w-4 h-4 text-[#E60023]" />
              <span className="text-xs font-extrabold text-[#1F1F1F]">Promo Anterin</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#2ECC71]/15 text-emerald-700 text-[11px] font-extrabold">
              {orderMode === 'pickup' ? 'Bebas Ongkir Pickup' : 'Tarif Hemat Aktif'}
            </span>
          </div>

          {/* 6. TIP UNTUK DRIVER (KHUSUS MODE ANTERIN) */}
          {orderMode === 'delivery' && (
            <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#E60023]" />
                <h3 className="text-xs font-extrabold text-[#1F1F1F]">Tip untuk Driver</h3>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {[0, 2000, 5000, 10000].map((amount) => {
                  const active = !showCustomTip && selectedTip === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => {
                        setShowCustomTip(false);
                        setSelectedTip(amount);
                      }}
                      className={`py-2 rounded-xl border text-[11px] font-extrabold transition cursor-pointer ${
                        active
                          ? 'border-[#E60023] bg-[#FFF5F6] text-[#E60023]'
                          : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      {amount === 0 ? 'Tanpa Tip' : `${amount / 1000}RB`}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowCustomTip(true)}
                  className={`py-2 rounded-xl border text-[11px] font-extrabold transition cursor-pointer ${
                    showCustomTip
                      ? 'border-[#E60023] bg-[#FFF5F6] text-[#E60023]'
                      : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  Lainnya
                </button>
              </div>

              {showCustomTip && (
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={customTipInput}
                  onChange={(e) => setCustomTipInput(e.target.value)}
                  placeholder="Masukkan nominal tip (Rp)..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                />
              )}
            </div>
          )}

          {/* 7. PILIHAN PEMBAYARAN & RINCIAN BIAYA */}
          <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 space-y-3 shadow-2xs">
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-[#1F1F1F]">Pilihan Pembayaran</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangePaymentMethod('cod')}
                  className={`p-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    paymentMethod === 'cod'
                      ? 'border-[#E60023] bg-[#FFF5F6] text-[#E60023]'
                      : 'border-zinc-200 text-zinc-600'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Tunai (COD)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangePaymentMethod('transfer')}
                  className={`p-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    paymentMethod === 'transfer'
                      ? 'border-[#E60023] bg-[#FFF5F6] text-[#E60023]'
                      : 'border-zinc-200 text-zinc-600'
                  }`}
                >
                  <Wallet className="w-4 h-4" />
                  <span>Transfer Bank</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-500">
                <span>Total Pesanan ({totalMenuCount} menu)</span>
                <span>Rp{subtotal.toLocaleString('id-ID')}</span>
              </div>

              {orderMode === 'delivery' && (
                <div className="flex justify-between text-zinc-500">
                  <span>Total Biaya Pengiriman ({activeSpeedObj.label})</span>
                  <span>
                    {finalDeliveryFee === 0
                      ? 'Gratis'
                      : `Rp${finalDeliveryFee.toLocaleString('id-ID')}`}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-zinc-500">
                <span>Biaya Layanan</span>
                <span>Rp{serviceFee.toLocaleString('id-ID')}</span>
              </div>

              {effectiveTip > 0 && (
                <div className="flex justify-between text-zinc-500">
                  <span>Tip Driver</span>
                  <span>Rp{effectiveTip.toLocaleString('id-ID')}</span>
                </div>
              )}

              <div className="pt-2 border-t border-zinc-100 flex items-baseline justify-between">
                <span className="text-sm font-extrabold text-[#1F1F1F]">Total</span>
                <div className="text-right">
                  <p className="text-base sm:text-lg font-extrabold text-[#E60023]">
                    Rp{grandTotal.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[10px] text-zinc-400">Sudah termasuk pajak</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 8. BOTTOM BAR TOMBOL BUAT PESANAN */}
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-zinc-200/90 px-4 py-3 shadow-lg">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-zinc-500 font-semibold">Total Pembayaran</p>
              <p className="text-base sm:text-lg font-extrabold text-[#E60023]">
                Rp{grandTotal.toLocaleString('id-ID')}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || cart.length === 0}
              className="px-6 py-3 rounded-xl bg-[#E60023] hover:bg-[#C4001D] disabled:bg-zinc-300 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#E60023]/20 cursor-pointer transition"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{orderMode === 'pickup' ? 'Buat Pesanan Pickup' : 'Pesan Sekarang'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}