import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import Navigation from '@/components/navigation';
import { Toaster } from '@/components/ui/sonner';
import { ScrollIndicator } from '@/components/ui/scroll-indicator';
import { AnalyticsTracker } from '@/components/analytics-tracker';
import { PwaRegistration } from '@/components/pwa-registration';
import { PublicContentSync } from '@/components/public-content-sync';
import { Suspense } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { personSchema, serializeJsonLd, siteDescription, siteName, siteUrl } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Efosa Igbinehi — Freelance AI & Software Engineer', template: '%s | Efosa Igbinehi' },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
  openGraph: { type: 'website', locale: 'en_GB', url: siteUrl, siteName, title: 'Efosa Igbinehi — AI & Software Engineer', description: siteDescription },
  twitter: { card: 'summary_large_image', creator: '@whizkidefos', title: 'Efosa Igbinehi — AI & Software Engineer', description: siteDescription },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#09090b' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body className={inter.className}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-background focus:p-4">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }} />
        {process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true' && <Analytics />}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ScrollIndicator />
          <Navigation />
          {children}
          <Suspense fallback={null}><AnalyticsTracker /></Suspense>
          <PublicContentSync />
          <PwaRegistration />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
