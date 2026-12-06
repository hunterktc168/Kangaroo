import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import { VENUE, buildVenueJsonLd } from '@/lib/venue';
import './globals.css';

const displayFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F4EC' },
    { media: '(prefers-color-scheme: dark)', color: '#0E0C0A' },
  ],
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
        height: 900,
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

const THEME_INIT_SCRIPT = `(function(){try{var k='kangaroo-bar-theme';var s=window.localStorage.getItem(k);var m=s==='light'||s==='dark'?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var r=document.documentElement;if(m==='dark'){r.classList.add('dark');}else{r.classList.remove('dark');}r.dataset.theme=m;var meta=document.querySelector('meta[name="theme-color"]');if(meta){meta.setAttribute('content',m==='dark'?'#0E0C0A':'#F8F4EC');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const venueJsonLd = buildVenueJsonLd(metadataBaseUrl);

  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(venueJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
