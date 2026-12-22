import {
  Store,
  SlidersHorizontal,
  TicketPercent,
  Image as ImageIcon,
  Zap,
  BadgePercent,
  UtensilsCrossed,
  Users,
  Bike,
  DollarSign,
  LucideIcon,
} from 'lucide-react';

export interface RoleMenuConfigItem {
  href: string;
  sidebarLabel: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const MERCHANT_ROLE_MENUS: RoleMenuConfigItem[] = [
  {
    href: '/admin/merchants',
    sidebarLabel: 'Data Penjual',
    title: 'Data & Verifikasi Penjual',
    description:
      'Kelola daftar toko mitra, setujui pendaftar baru, pantau status buka/tutup, dan atur verifikasi toko.',
    badge: 'Database Toko',
    icon: Store,
    accentBg: 'bg-[#F2FBF4]',
    accentText: 'text-[#008A15]',
    accentBorder: 'border-[#00B81D]/30',
  },
  {
    href: '/admin/merchant-features',
    sidebarLabel: 'Fitur Mitra',
    title: 'Fitur Mitra Penjual',
    description:
      'Atur hak akses fitur, modul promo toko, serta pengaturan operasional untuk halaman dashboard penjual.',
    badge: 'Konfigurasi Fitur',
    icon: SlidersHorizontal,
    accentBg: 'bg-[#FFF5F6]',
    accentText: 'text-[#E60023]',
    accentBorder: 'border-[#E60023]/25',
  },
  {
    href: '/admin/promo-templates',
    sidebarLabel: 'Template Voucher',
    title: 'Template Voucher Resmi',
    description:
      'Sediakan desain banner & aturan diskon voucher siap pakai agar mitra penjual bisa menayangkan promo dalam 1 klik.',
    badge: 'Promo Penjual',
    icon: TicketPercent,
    accentBg: 'bg-[#F2FBF4]',
    accentText: 'text-[#008A15]',
    accentBorder: 'border-[#00B81D]/30',
  },
];

export const CUSTOMER_ROLE_MENUS: RoleMenuConfigItem[] = [
  {
    href: '/admin/hero-banners',
    sidebarLabel: 'Banner Pelanggan',
    title: 'Banner Utama Pelanggan',
    description:
      'Atur carousel banner utama di halaman depan pelanggan (rasio 21:8) beserta teks judul dan urutan tampilnya.',
    badge: 'Carousel Beranda',
    icon: ImageIcon,
    accentBg: 'bg-[#FFF5F6]',
    accentText: 'text-[#E60023]',
    accentBorder: 'border-[#E60023]/25',
  },
  {
    href: '/admin/quick-actions',
    sidebarLabel: 'Menu Cepat',
    title: 'Menu Cepat (Quick Actions)',
    description:
      'Atur ikon pintasan layanan utama yang tampil di bagian atas layar beranda aplikasi pembeli.',
    badge: 'Pintasan Utama',
    icon: Zap,
    accentBg: 'bg-[#F2FBF4]',
    accentText: 'text-[#008A15]',
    accentBorder: 'border-[#00B81D]/30',
  },
  {
    href: '/admin/promo-highlights',
    sidebarLabel: 'Sorotan Promo',
    title: 'Sorotan Promo & Diskon',
    description:
      'Kelola kampanye sorotan promo spesial untuk menarik minat belanja pelanggan.',
    badge: 'Promosi',
    icon: BadgePercent,
    accentBg: 'bg-[#FFF5F6]',
    accentText: 'text-[#E60023]',
    accentBorder: 'border-[#E60023]/25',
  },
  {
    href: '/admin/food-categories',
    sidebarLabel: 'Kategori Menu',
    title: 'Kategori Menu & Usaha',
    description:
      'Tambah, ubah ikon, dan urutkan kategori kuliner maupun belanja yang tampil di katalog pembeli.',
    badge: 'Katalog',
    icon: UtensilsCrossed,
    accentBg: 'bg-[#F2FBF4]',
    accentText: 'text-[#008A15]',
    accentBorder: 'border-[#00B81D]/30',
  },
  {
    href: '/admin/customers',
    sidebarLabel: 'Data Pelanggan',
    title: 'Data Pelanggan',
    description:
      'Lihat daftar pengguna terdaftar, riwayat aktivitas akun, dan manajemen status akun pembeli.',
    badge: 'User Pembeli',
    icon: Users,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
  },
];

export const DRIVER_ROLE_MENUS: RoleMenuConfigItem[] = [
  {
    href: '/admin/drivers',
    sidebarLabel: 'Data Kurir',
    title: 'Data & Verifikasi Kurir',
    description:
      'Setujui pendaftar mitra kurir baru, cek kelengkapan kendaraan, dan pantau status aktif armada.',
    badge: 'Armada Kurir',
    icon: Bike,
    accentBg: 'bg-[#F2FBF4]',
    accentText: 'text-[#008A15]',
    accentBorder: 'border-[#00B81D]/30',
  },
  {
    href: '/admin/delivery-rates',
    sidebarLabel: 'Tarif Ongkir & Komisi',
    title: 'Tarif Ongkir & Bagi Hasil',
    description:
      'Atur ongkos kirim dasar, tarif tambahan per kilometer pengantaran kurir, dan persentase komisi platform.',
    badge: 'Tarif & Komisi',
    icon: DollarSign,
    accentBg: 'bg-[#FFF5F6]',
    accentText: 'text-[#E60023]',
    accentBorder: 'border-[#E60023]/25',
  },
];