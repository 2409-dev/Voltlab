import type { Metadata } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { AiTutorDrawer } from '@/components/AiTutorDrawer';
import { getCategoryTree } from '@/lib/catalog';
import { getCurrentUser } from '@/lib/auth';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'VoltLab — ECE Component Store & Interactive 3D Hardware Lab',
    template: '%s | VoltLab',
  },
  description:
    'Electronic components store and interactive 3D learning workbench for Electronics & Communication Engineering students. Inspect pinouts in 3D, study formulas, and order lab parts.',
  openGraph: {
    title: 'VoltLab — ECE Component Store & Interactive 3D Hardware Lab',
    description:
      'Explore 40+ ECE hardware categories, inspect interactive 3D models with pinout hotspots, and learn with an embedded AI ECE Lab Tutor.',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [categoryTree, initialUser] = await Promise.all([
    getCategoryTree(),
    getCurrentUser(),
  ]);

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col">
        <Providers initialUser={initialUser}>
          <Navbar categories={categoryTree} />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <AiTutorDrawer />
        </Providers>
      </body>
    </html>
  );
}
