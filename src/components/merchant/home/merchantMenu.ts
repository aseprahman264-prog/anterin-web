export type MerchantMenuCategory = 'all' | 'operasional' | 'keuangan';

export interface MerchantMenuItem {
  id: string;
  label: string;
  href: string;
  category: Exclude<MerchantMenuCategory, 'all'>;
  isAnchor?: boolean;
  iconSrc: string;
  badgeColor?: string;
}

export const MERCHANT_STAT_ICONS = {
  totalOmzet: '/icons/merchant/stats/total-omzet.png',
  orderSelesai: '/icons/merchant/stats/order-selesai.png',
  totalMenu: '/icons/merchant/stats/total-menu.png',
} as const;

export const MERCHANT_GRID_MENUS: MerchantMenuItem[] = [
  {
    id: 'pesanan-masuk',
    label: 'Order Masuk',
    href: '#pesanan-masuk',
    category: 'operasional',
    isAnchor: true,
    iconSrc: '/icons/merchant/menu/pesanan-masuk.png',
    badgeColor: 'bg-red-600 text-white',
  },
  {
    id: 'sedang-proses',
    label: 'Diproses',
    href: '/merchant/orders',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/sedang-proses.png',
    badgeColor: 'bg-amber-500 text-zinc-950',
  },
  {
    id: 'atur-stok',
    label: 'Atur Stok',
    href: '/merchant/products',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/katalog-menu.png',
  },
  {
    id: 'tambah-menu',
    label: 'Tambah Menu',
    href: '/merchant/products/new',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/tambah-menu.png',
  },
  {
    id: 'menu-paket',
    label: 'Menu Paket',
    href: '/merchant/bundles',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/menu-paket.png',
  },
  {
    id: 'etalase-pin',
    label: 'Etalase Menu',
    href: '/merchant/showcase',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/etalase-pin.png',
  },
  {
    id: 'cetak-nota',
    label: 'Cetak Nota',
    href: '/merchant/receipts',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/cetak-nota.png',
  },
  {
    id: 'tarik-saldo',
    label: 'Tarik Saldo',
    href: '/merchant/withdraw',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/tarik-saldo.png',
  },
  {
    id: 'mutasi-dana',
    label: 'Mutasi Dana',
    href: '/merchant/finance',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/mutasi-dana.png',
  },
  {
    id: 'laporan-omzet',
    label: 'Laporan',
    href: '/merchant/reports',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/laporan-omzet.png',
  },
  {
    id: 'riwayat-order',
    label: 'Riwayat',
    href: '/merchant/history',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/riwayat-order.png',
  },
  {
    id: 'promo-toko',
    label: 'Promo Toko',
    href: '/merchant/promos',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/promo-toko.png',
  },
  {
    id: 'pelanggan-setia',
    label: 'Pelanggan',
    href: '/merchant/customers',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/pelanggan-setia.png',
  },
  {
    id: 'akses-kasir',
    label: 'Kasir & Staf',
    href: '/merchant/staff',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/akses-kasir.png',
  },
  {
    id: 'qr-toko',
    label: 'QR Toko',
    href: '/merchant/qr-store',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/qr-toko.png',
  },
  {
    id: 'catatan-modal',
    label: 'Catatan Modal',
    href: '/merchant/expenses',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/catatan-modal.png',
  },
  {
    id: 'jam-buka',
    label: 'Jam Buka',
    href: '/merchant/profile',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/jam-buka.png',
  },
  {
    id: 'ulasan-toko',
    label: 'Ulasan',
    href: '/merchant/reviews',
    category: 'operasional',
    iconSrc: '/icons/merchant/menu/ulasan-toko.png',
  },
  {
    id: 'profil-toko',
    label: 'Profil Toko',
    href: '/merchant/profile',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/profil-toko.png',
  },
  {
    id: 'bantuan',
    label: 'Bantuan',
    href: '/merchant/help',
    category: 'keuangan',
    iconSrc: '/icons/merchant/menu/bantuan.png',
  },
];