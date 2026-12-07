import type { Metadata } from 'next';
import {
  Outfit,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';
import AppBrandSync from '@/components/AppBrandSync';

const outfitDisplay = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  display: 'swap',
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ANTERiN — Tinggal Pesan, Kami Anterin!',
  description: 'Platform pesan-antar makanan dan barang hyperlocal.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${outfitDisplay.variable} ${jakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-white text-[#1F1F1F] selection:bg-[#E60023] selection:text-white">
        <AppBrandSync />
        {children}
      </body>
    </html>
  );
}