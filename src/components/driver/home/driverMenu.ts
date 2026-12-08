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
    href: '/driver/wallet',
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
    href: '/driver/history',
    iconSrc: '/icons/driver/menu/pendapatan.png',
  },
  {
    id: 'peta-rute',
    label: 'Peta Rute',
    href: '/driver/active',
    iconSrc: '/icons/driver/menu/peta-rute.png',
  },
  {
    id: 'akun-mitra',
    label: 'Akun Mitra',
    href: '/driver/profile',
    iconSrc: '/icons/driver/menu/akun-mitra.png',
  },
];