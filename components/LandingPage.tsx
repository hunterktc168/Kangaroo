import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react';
import { VENUE } from '@/lib/venue';
import { DrinkMenuSection } from './DrinkMenuSection';
import { GallerySection } from './GallerySection';
import { Header } from './Header';
import { HoursReservationSheet } from './HoursReservationSheet';
import { KangarooMark } from './KangarooMark';
import { LiveVenueStatus } from './LiveVenueStatus';
import { ResilientPhoto } from './ResilientPhoto';
import { Street136NeighborhoodHub } from './Street136NeighborhoodHub';

const TICKER_ITEMS = [
  'Aperitivo 17:00 – 19:30',
  'Hand-Cut Crystal Ice',
  'Kampot Citrus & Pepper',
  'Vinyl After Midnight',
  'No. 58 · Street 136',
  'Riverside · Phnom Penh',
] as const;

export function LandingPage({ mapsApiKey }: { mapsApiKey?: string }) {
  return (
    <div
      id="top"
      className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--accent-primary)] focus:px-4 focus:py-3 focus:text-xs focus:font-semibold focus:text-[var(--accent-ink)]"
      >
        Skip to main content
      </a>

      <Header />

      <main id="main-content">
        {/* Hero Section */}
        <section
          aria-labelledby="hero-heading"
          className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-10 lg:pb-16 lg:pt-16"
        >
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Editorial Copy */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                  Phnom Penh <span aria-hidden="true">·</span> Street 136{' '}
                  <span aria-hidden="true">·</span> No. {VENUE.streetNumber}
                </p>

                <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                      Velvet &amp; Brushed Brass
                    </p>
                    <h1
                      id="hero-heading"
                      className="mt-3 font-[family-name:var(--font-display)] text-5xl font-semibold leading-[0.94] tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl"
                    >
                      Kangaroo{' '}
                      <span className="block italic text-[var(--accent-primary)]">
                        Bar.
                      </span>
                    </h1>
                  </div>

                  <div
                    aria-label="Street number 58"
                    className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-center"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                      No.
                    </span>
                    <strong className="font-[family-name:var(--font-display)] text-3xl font-semibold leading-none tabular-nums text-[var(--accent-primary)]">
                      {VENUE.streetNumber}
                    </strong>
                  </div>
                </div>

                <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
                  From sun-warmed Aperitivo spritzes at five to candlelit stirred
                  classics past midnight—your intimate cocktail corner on Street
                  136 near the Riverside.
                </p>

                <div className="mt-6">
                  <LiveVenueStatus />
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#reserve"
                    className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 py-3 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                  >
                    <span>Reserve a Booth</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href="#hours-drinks"
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 text-xs font-medium tracking-wide text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <span>Explore Cocktail Index</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-hairline)] pt-5 font-mono text-xs text-[var(--text-secondary)]">
                <span>Aperitivo &amp; After Hours</span>
                <span aria-hidden="true">·</span>
                <span>Daun Penh</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  No. {VENUE.streetNumber} / Street 136
                </span>
              </div>
            </div>

            {/* Hero Photography Frame */}
            <div className="relative lg:col-span-6">
              <div className="relative h-80 w-full overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:h-[420px] lg:h-full lg:min-h-[500px]">
                <ResilientPhoto
                  src={VENUE.images.hero.asset}
                  alt={VENUE.images.hero.alt}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                  fallbackLabel="Kangaroo Bar · Street 136"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/85 via-[#0E0C0A]/20 to-transparent"
                />

                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-4 border-t border-white/15 pt-3 font-mono text-xs text-[#F4EFE6]/90">
                  <span>{VENUE.images.hero.captionLeft}</span>
                  <span className="tabular-nums text-[#D99B38]">
                    {VENUE.images.hero.captionRight}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subtle Editorial Ticker Ribbon */}
        <div
          aria-label="House highlights"
          className="ticker-container overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 text-[var(--text-secondary)]"
        >
          <div className="ticker-track font-mono text-xs uppercase tracking-[0.18em]">
            <div className="flex shrink-0 items-center gap-6 px-3">
              {TICKER_ITEMS.map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-6 whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span
                    aria-hidden="true"
                    className="text-[var(--accent-primary)]"
                  >
                    ◆
                  </span>
                </span>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="ticker-duplicate flex shrink-0 items-center gap-6 px-3"
            >
              {TICKER_ITEMS.map((item) => (
                <span
                  key={`${item}-dup`}
                  className="flex items-center gap-6 whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span className="text-[var(--accent-primary)]">◆</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 01. The Bar */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
            <div className="lg:col-span-2">
              <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-primary)]">
                01. The House
              </p>
            </div>

            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                Mid-century craft on Street 136
              </p>
              <h2
                id="about-heading"
                className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
              >
                Unrushed pours in{' '}
                <span className="italic text-[var(--accent-primary)]">
                  warm brass
                </span>{' '}
                light.
              </h2>
            </div>

            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-lg font-medium leading-relaxed text-[var(--text-primary)] sm:text-xl">
                Tucked off Sisowath Quay at No. {VENUE.streetNumber}, Kangaroo
                Bar bridges Phnom Penh&apos;s golden aperitivo hour with an
                intimate late-night vinyl room.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                Expect hand-carved crystal ice, Kampot botanical infusions,
                zero-proof distillates made with equal care, and quiet booths
                built for real conversation.
              </p>

              <div className="mt-6">
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 border-b border-[var(--accent-primary)] py-2 text-xs font-semibold tracking-wide text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
                >
                  <span>Directions to No. {VENUE.streetNumber}</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Atmospheric Photo Band */}
        <section
          aria-label="Bar craft and service"
          className="relative h-80 w-full overflow-hidden border-y border-[var(--border-hairline)] sm:h-[420px]"
        >
          <ResilientPhoto
            src={VENUE.images.band.asset}
            alt={VENUE.images.band.alt}
            sizes="100vw"
            fallbackLabel="Hand-Cut Ice & Brushed Brass Service"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E0C0A]/85 via-[#0E0C0A]/45 to-[#0E0C0A]/15"
          />

          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#D99B38]">
              Measured to the milliliter
            </p>
            <h2 className="mt-3 max-w-xl font-[family-name:var(--font-display)] text-4xl font-semibold leading-[0.95] tracking-tight text-[#F4EFE6] sm:text-6xl">
              Stirred cold,{' '}
              <span className="italic text-[#D99B38]">served slow.</span>
            </h2>
          </div>

          <p className="absolute bottom-4 right-4 z-10 font-mono text-xs text-[#F4EFE6]/80 sm:right-10">
            {VENUE.images.band.caption}
          </p>
        </section>

        {/* 02. Cocktail Index, Hours & Reservations */}
        <section
          id="hours-drinks"
          aria-labelledby="hours-drinks-heading"
          className="py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-2">
                <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-primary)]">
                  02. The Ledger
                </p>
              </div>

              <div className="lg:col-span-10">
                <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                      Cocktail Index · Tasting Notes · Hours
                    </p>
                    <h2
                      id="hours-drinks-heading"
                      className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
                    >
                      Tonight&apos;s Pours &amp; Service Schedule.
                    </h2>
                  </div>
                  <p className="max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                    Filter by flavor profile and select any cocktail row to
                    inspect glassware, spirit base, and bartender notes.
                  </p>
                </div>

                {/* Hours/Reservation Panel + Interactive Cocktail Ledger */}
                <div className="mt-8 grid gap-6 lg:grid-cols-12">
                  <HoursReservationSheet />
                  <DrinkMenuSection />
                </div>

                {/* Direct Contact Channels */}
                <div
                  id="contact"
                  className="mt-6 grid gap-5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:grid-cols-3"
                >
                  {VENUE.contacts.map((channel, index) => {
                    const Icon =
                      index === 0
                        ? Phone
                        : index === 1
                          ? MessageCircle
                          : Share2;
                    return (
                      <div key={channel.label} className="space-y-1.5">
                        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-primary)]">
                          <Icon
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                          <span>{channel.label}</span>
                        </div>
                        <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                          {channel.value}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {channel.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03. After Dark Lightbox Photo Gallery */}
        <GallerySection />

        {/* 04. Street 136 Nightlife Guide + 05. Find Us Interactive Google Map */}
        <Street136NeighborhoodHub mapsApiKey={mapsApiKey} />

        {/* Editorial Closing Callout */}
        <section
          aria-label="Visit Kangaroo Bar"
          className="relative overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-20 text-center sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-8 opacity-10"
          >
            <KangarooMark className="h-36 w-36" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              Street 136 · Phnom Penh
            </p>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              Your corner stool{' '}
              <span className="italic text-[var(--accent-primary)]">
                awaits.
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Open daily from 17:00 ICT at No. {VENUE.streetNumber}. Launch
              live walking or tuk-tuk navigation straight to our door.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={VENUE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-6 py-3 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#hours-drinks"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-5 py-3 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)]"
              >
                <span>Back to Cocktail Menu</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <a
              href="#top"
              className="flex min-h-11 items-center gap-2.5 whitespace-nowrap"
            >
              <KangarooMark className="h-8 w-8" />
              <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                Kangaroo{' '}
                <span className="italic text-[var(--accent-primary)]">Bar</span>
              </span>
            </a>

            <p className="font-mono text-xs text-[var(--text-secondary)]">
              {VENUE.fullAddress}
            </p>

            <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
              <a
                href="#about"
                className="inline-flex min-h-11 items-center py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                The House
              </a>
              <a
                href="#hours-drinks"
                className="inline-flex min-h-11 items-center py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Cocktail Index
              </a>
              <a
                href="#gallery"
                className="inline-flex min-h-11 items-center py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Gallery
              </a>
              <a
                href="#nightlife-guide"
                className="inline-flex min-h-11 items-center py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Street 136
              </a>
              <a
                href="#find-us"
                className="inline-flex min-h-11 items-center py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Directions
              </a>
              <Link
                href="/forms"
                className="inline-flex min-h-11 items-center py-2 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Forms Studio
              </Link>
            </nav>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-[var(--border-hairline)] pt-5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center">
            <p>© 2026 {VENUE.name}. All rights reserved.</p>
            <p className="font-mono tabular-nums">
              No. {VENUE.streetNumber}, Street 136 · Phnom Penh
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
