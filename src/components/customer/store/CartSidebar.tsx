'use client';

import {
  ShoppingBag,
  Trash2,
  MapPin,
  Plus,
  Minus,
  CheckCircle2,
  Loader2,
  Store,
  Banknote,
  QrCode,
} from 'lucide-react';

export interface CartProduct {
  id: string;
  name: string;
  price: number;
  merchants?: {
    store_name?: string;
  } | null;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartSidebarProps {
  cart: CartItem[];
  baseDeliveryFee: number;
  deliveryAddress: string;
  onAddressChange: (val: string) => void;
  paymentMethod: 'cod' | 'transfer';
  onPaymentMethodChange: (method: 'cod' | 'transfer') => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onSubmitOrder: (e: React.FormEvent) => void;
  submitting: boolean;
  isMaintenance: boolean;
}

export default function CartSidebar({
  cart,
  baseDeliveryFee,
  deliveryAddress,
  onAddressChange,
  paymentMethod,
  onPaymentMethodChange,
  onUpdateQty,
  onClearCart,
  onSubmitOrder,
  submitting,
  isMaintenance,
}: CartSidebarProps) {
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = cart.length > 0 ? baseDeliveryFee : 0;
  const grandTotal = subtotal + deliveryFee;
  const merchantName = cart[0]?.product?.merchants?.store_name;

  return (
    <aside className="lg:col-span-4 bg-white p-5 rounded-3xl border border-zinc-200/85 shadow-sm lg:sticky lg:top-20 space-y-4 relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />

      <div className="flex items-center justify-between border-b border-zinc-100 pb-3 pt-0.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <h2 className="font-extrabold text-sm sm:text-base text-[#1F1F1F]">
            Keranjang Pesanan
          </h2>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-extrabold text-[#E60023] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Kosongkan
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-7 px-4 space-y-3 bg-[#FFF5F6]/60 rounded-2xl border border-dashed border-[#E60023]/25">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E60023] text-white flex items-center justify-center shadow-md shadow-[#E60023]/20">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
              Keranjangmu masih kosong
            </p>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Pilih menu favoritmu terlebih dahulu untuk mulai memesan dan diantar kurir.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmitOrder} className="space-y-4">
          {merchantName && (
            <div className="px-3 py-2 rounded-xl bg-[#FFF5F6] border border-[#E60023]/20 flex items-center gap-2 text-xs font-extrabold text-[#E60023]">
              <Store className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{merchantName}</span>
            </div>
          )}

          {/* Daftar Item */}
          <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center justify-between gap-2 text-xs border-b border-zinc-100 pb-2"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#1F1F1F] truncate">{item.product.name}</p>
                  <p className="text-[#E60023] font-extrabold">
                    Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.product.id, -1)}
                    className="w-6 h-6 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-[#1F1F1F] flex items-center justify-center cursor-pointer transition"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-extrabold w-4 text-center text-[#1F1F1F]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.product.id, 1)}
                    className="w-6 h-6 rounded-lg bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center cursor-pointer transition"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Metode Pembayaran (COD vs Transfer) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#1F1F1F]">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPaymentMethodChange('cod')}
                className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-[#2ECC71] bg-emerald-50/70 text-[#1F1F1F] ring-1 ring-[#2ECC71]'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-[#2ECC71]/50'
                }`}
              >
                <Banknote className="w-4 h-4 text-[#2ECC71] shrink-0" />
                <div>
                  <p className="text-xs font-extrabold leading-tight">COD Tunai</p>
                  <p className="text-[10px] text-zinc-500">Bayar di tempat</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onPaymentMethodChange('transfer')}
                className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 cursor-pointer ${
                  paymentMethod === 'transfer'
                    ? 'border-[#E60023] bg-[#FFF5F6] text-[#1F1F1F] ring-1 ring-[#E60023]'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-[#E60023]/50'
                }`}
              >
                <QrCode className="w-4 h-4 text-[#E60023] shrink-0" />
                <div>
                  <p className="text-xs font-extrabold leading-tight">Transfer</p>
                  <p className="text-[10px] text-zinc-500">Bank / QRIS</p>
                </div>
              </button>
            </div>
          </div>

          {/* Input Alamat Pengantaran */}
          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#E60023]" /> Alamat Pengantaran
            </label>
            <textarea
              rows={2}
              required
              value={deliveryAddress}
              onChange={(e) => onAddressChange(e.target.value)}
              placeholder="Contoh: Jl. Merdeka No. 12, Rumah Pagar Hitam..."
              className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
            />
          </div>

          {/* Rincian Biaya */}
          <div className="bg-zinc-50/90 p-3.5 rounded-2xl border border-zinc-200/70 space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal Menu</span>
              <span className="font-bold text-[#1F1F1F]">
                Rp {subtotal.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Ongkos Kirim</span>
              <span className="font-bold text-[#1F1F1F]">
                Rp {deliveryFee.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between font-extrabold text-sm text-[#1F1F1F] pt-2 border-t border-zinc-200/80">
              <span>Total Bayar ({paymentMethod === 'cod' ? 'COD' : 'Transfer'})</span>
              <span className="text-[#E60023]">Rp {grandTotal.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || isMaintenance}
            className="w-full py-3.5 bg-[#E60023] hover:bg-[#C4001D] disabled:opacity-50 text-white font-extrabold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#E60023]/25 transition cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Memproses Pesanan...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" /> Pesan Sekarang
              </>
            )}
          </button>
        </form>
      )}
    </aside>
  );
}