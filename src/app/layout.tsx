import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../apex/styles/index.css';
import { HEAD_SCRIPT } from '../apex/head-script';
import { ICON } from '../apex/icon';

export const metadata: Metadata = {
  title: 'APEX ONE — Engineered Beyond Limits · APEX AUTOMOTIVE',
  description:
    'APEX ONE is a fictional all-electric, track-focused hypercar concept by APEX AUTOMOTIVE. A cinematic, scroll-directed journey through design, engineering and performance.',
  openGraph: {
    title: 'APEX ONE — Engineered Beyond Limits',
    description: 'An uncompromising expression of speed, precision, and human ambition. A fictional electric hypercar concept.',
    type: 'website',
  },
  icons: { icon: ICON },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#08090B' };

const FONTS = ['archivo-latin-wdth-normal', 'inter-tight-latin-wght-normal'];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The head script adds classes / data-mode to <html> before hydration, so React must not treat that as a mismatch.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
        {FONTS.map((f) => (
          <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
        <noscript>
          <style>{'#preloader{display:none!important}'}</style>
        </noscript>
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
