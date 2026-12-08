export interface DriverMenuItem {
  id: string;
  label: string;
  href: string;
  isAnchor?: boolean;
  iconSrc: string;
  badgeColor?: string;
}

export const DRIVER_STAT_ICONS = {
  saldoDeposit: '/icons/driver/stats/saldo-deposit.png',
  totalOngkir: '/icons/driver/stats/total-ongkir.png',
  selesaiAntar: '/icons/driver/stats/selesai-antar.png',
} as const;

export const DRIVER_GRID_MENUS: DriverMenuItem[] = [
  {
    id: 'order-masuk',
    label: 'Order Masuk',
    href: '#radar-order',
    isAnchor: true,
    iconSrc: '/icons/driver/menu/order-masuk.png',
    badgeColor: 'bg-red-600 text-white',
  },
  {
    id: 'sedang-antar',
    label: 'Sedang Antar',
    href: '/driver/active',
    iconSrc: '/icons/driver/menu/sedang-antar.png',
    badgeColor: 'bg-green-600 text-white',
  },
  {
    id: 'top-up',
    label: 'Top Up Saldo',
    href: '/driver/wallet',
    iconSrc: '/icons/driver/menu/top-up.png',
  },
  {
    id: 'tarik-dana',
    label: 'Tarik Dana',
    href: '/driver/withdraw',
    iconSrc: '/icons/driver/menu/tarik-dana.png',
  },
  {
    id: 'riwayat-order',
    label: 'Riwayat Order',
    href: '/driver/history',
    iconSrc: '/icons/driver/menu/riwayat-order.png',
  },
  {
    id: 'pendapatan',
    label: 'Pendapatan',
    href: '/driver/earnings',
    iconSrc: '/icons/driver/menu/pendapatan.png',
  },
  {
    id: 'peta-rute',
    label: 'Peta Rute',
    href: '/driver/map',
    iconSrc: '/icons/driver/menu/peta-rute.png',
  },
  {
    id: 'performa',
    label: 'Performa',
    href: '/driver/performance',
    iconSrc: '/icons/driver/menu/performa.png',
  },
  {
    id: 'insentif',
    label: 'Insentif',
    href: '/driver/incentives',
    iconSrc: '/icons/driver/menu/insentif.png',
  },
  {
    id: 'dokumen',
    label: 'Dokumen',
    href: '/driver/documents',
    iconSrc: '/icons/driver/menu/dokumen.png',
  },
  {
   id: 'pengaturan',
    label: 'Pengaturan',
    href: '/driver/settings',
    iconSrc: '/icons/driver/menu/pengaturan.png',
  },
  {
    id: 'bantuan',
    label: 'Pusat Bantuan',
    href: '/driver/support',
    iconSrc: '/icons/driver/menu/bantuan.png',
  },
];

