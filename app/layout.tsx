import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import { MapsQuotaMonitor } from '@/components/MapsQuotaMonitor';
import { VENUE, buildVenueJsonLd } from '@/lib/venue';
import './globals.css';

const displayFont = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const bodyFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const rawAppUrl = process.env.APP_URL?.trim();
const metadataBaseUrl =
  rawAppUrl && rawAppUrl.startsWith('http')
    ? rawAppUrl
    : 'http://localhost:3000';

export const viewport: Viewport = {
  themeColor: '#111114',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(metadataBaseUrl),
  title: VENUE.seo.title,
  description: VENUE.seo.description,
  keywords: [...VENUE.seo.keywords],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: VENUE.name,
    title: VENUE.seo.title,
    description: VENUE.seo.description,
    images: [
      {
        url: VENUE.images.hero.src,
        width: 1600,
        height: 1067,
        alt: VENUE.images.hero.alt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: VENUE.seo.title,
    description: VENUE.seo.description,
    images: [VENUE.images.hero.src],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const venueJsonLd = buildVenueJsonLd(metadataBaseUrl);

  return (
    <html
      lang="en"
      data-theme="dark"
      className={`dark ${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(venueJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <ThemeProvider>
          <MapsQuotaMonitor>{children}</MapsQuotaMonitor>
        </ThemeProvider>
      </body>
    </html>
  );
}
