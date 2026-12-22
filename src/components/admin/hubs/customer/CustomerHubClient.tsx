'use client';

import RoleHubView from '../RoleHubView';
import {
  Smartphone,
  Zap,
  BadgePercent,
  UtensilsCrossed,
  Users,
  Image as ImageIcon,
} from 'lucide-react';

export default function CustomerHubClient() {
  return (
    <RoleHubView
      roleBadge="Plot Aplikasi Pembeli"
      title="Pengaturan Halaman Pembeli"
      subtitle="Pilih komponen tampilan beranda pelanggan, banner utama, sorotan promo, kategori produk, hingga manajemen akun pembeli."
      headerIcon={Smartphone}
      accentColor="red"
      items={[
        {
          href: '/admin/hero-banners',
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
          title: 'Data Pelanggan',
          description:
            'Lihat daftar pengguna terdaftar, riwayat aktivitas akun, dan manajemen status akun pembeli.',
          badge: 'User Pembeli',
          icon: Users,
          accentBg: 'bg-sky-50',
          accentText: 'text-sky-700',
          accentBorder: 'border-sky-200',
        },
      ]}
    />
  );
}