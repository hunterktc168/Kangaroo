import {
  ArrowDown,
  ArrowUpRight,
  Clock,
  MessageCircle,
  Phone,
  Share2,
  Wine,
} from 'lucide-react';
import { VENUE } from '@/lib/venue';
import { Header } from './Header';
import { KangarooMark } from './KangarooMark';
import { LocationSection } from './LocationSection';
import { ResilientPhoto } from './ResilientPhoto';

const TICKER_ITEMS = [
  'Kangaroo Bar',
  'Street 136',
  'Phnom Penh',
  'No. 58',
  'Riverside Nights',
  'Open Evenings',
] as const;

export function LandingPage() {
  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--accent)] focus:px-4 focus:py-3 focus:text-xs focus:font-bold focus:text-[var(--accent-ink)]"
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
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Hero Copy */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  Phnom Penh <span aria-hidden="true">·</span> Street 136{' '}
                  <span aria-hidden="true">·</span> No. {VENUE.streetNumber}
                </p>

                <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                      Good nights start at
                    </p>
                    <h1
                      id="hero-heading"
                      className="mt-3 text-5xl font-bold leading-[0.95] tracking-tight text-[var(--text)] sm:text-6xl lg:text-7xl"
                    >
                      Kangaroo{' '}
                      <span className="block text-[var(--accent)]">Bar.</span>
                    </h1>
                  </div>

                  <div
                    aria-label="Street number 58"
                    className="flex h-20 w-20 shrink-0 rotate-6 flex-col items-center justify-center rounded-full border border-[var(--accent)] text-center text-[var(--accent)]"
                  >
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">
                      No.
                    </span>
                    <strong className="font-mono text-2xl font-bold leading-none tabular-nums">
                      {VENUE.streetNumber}
                    </strong>
                  </div>
                </div>

                <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--muted)]">
                  Your next stop on Street 136. Drop in, get comfortable, and
                  make a night of it in the heart of Phnom Penh&apos;s Riverside
                  district.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={VENUE.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 bg-[var(--accent)] px-5 py-3 text-xs font-bold tracking-wide text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <span>Get Directions</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href="#about"
                    className="inline-flex min-h-11 items-center gap-2 border border-[var(--line)] px-4 py-3 text-xs font-semibold tracking-wide text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>Take a Look</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--line)] pt-5 font-mono text-xs text-[var(--muted)]">
                <span>Phnom Penh</span>
                <span aria-hidden="true">·</span>
                <span>Cambodia</span>
                <span aria-hidden="true">·</span>
                <span>No. {VENUE.streetNumber} / Street 136</span>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative lg:col-span-6">
              <div className="relative h-80 w-full overflow-hidden border border-[var(--line)] bg-[var(--surface)] sm:h-[420px] lg:h-full lg:min-h-[480px]">
                <ResilientPhoto
                  src={VENUE.images.hero.src}
                  alt={VENUE.images.hero.alt}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                  fallbackLabel="Kangaroo Bar · Street 136"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                />

                <div className="absolute right-4 top-4 flex h-20 w-20 -rotate-6 flex-col items-center justify-center rounded-full bg-[var(--lime)] p-2 text-center font-[family-name:var(--font-display)] text-xs font-bold leading-tight text-[var(--lime-ink)] shadow-md sm:h-24 sm:w-24">
                  <span>Good</span>
                  <span>Vibes</span>
                  <span>Only</span>
                </div>

                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-4 font-mono text-xs font-medium text-white">
                  <span>{VENUE.images.hero.captionLeft}</span>
                  <span className="tabular-nums">
                    {VENUE.images.hero.captionRight}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-4 font-mono text-xs text-[var(--muted)]">
            <span>Come as you are</span>
            <span className="hidden sm:inline">Stay for the moment</span>
            <a
              href="#hours-drinks"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Hours &amp; Drinks below ↓
            </a>
          </div>
        </section>

        {/* Animated Marquee Ticker with Reduced-Motion Support */}
        <div
          aria-label="Venue highlights banner"
          className="ticker-container overflow-hidden border-y border-[var(--line)] bg-[var(--accent)] py-3.5 text-[var(--accent-ink)]"
        >
          <div className="ticker-track font-[family-name:var(--font-display)] text-sm font-bold tracking-wide sm:text-base">
            <div className="flex shrink-0 items-center gap-6 px-3">
              {TICKER_ITEMS.map((item) => (
                <span key={item} className="flex items-center gap-6 whitespace-nowrap">
                  <span>{item}</span>
                  <span aria-hidden="true">·</span>
                </span>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="ticker-duplicate flex shrink-0 items-center gap-6 px-3"
            >
              {TICKER_ITEMS.map((item) => (
                <span key={`${item}-dup`} className="flex items-center gap-6 whitespace-nowrap">
                  <span>{item}</span>
                  <span>·</span>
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
              <p className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
                01. The Bar
              </p>
            </div>

            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                A Street 136 stop
              </p>
              <h2
                id="about-heading"
                className="mt-3 text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl"
              >
                Find your{' '}
                <span className="text-[var(--accent)]">after-hours</span>{' '}
                corner.
              </h2>
            </div>

            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-lg font-medium leading-relaxed text-[var(--text)] sm:text-xl">
                Right in the mix on Street 136, Kangaroo Bar is a place to
                pause, meet up, and enjoy Phnom Penh after dark.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                Whether you&apos;re exploring the Riverside neighborhood or
                meeting friends nearby, make No. {VENUE.streetNumber} your
                starting point. Good company, a relaxed welcome, and your night
                at your pace.
              </p>

              <div className="mt-6">
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 border-b border-[var(--accent)] py-2 text-xs font-bold tracking-wide text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                >
                  <span>We&apos;re at No. {VENUE.streetNumber}</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Atmospheric Photo Band */}
        <section
          aria-label="Bar atmosphere"
          className="relative h-80 w-full overflow-hidden border-y border-[var(--line)] sm:h-[420px]"
        >
          <ResilientPhoto
            src={VENUE.images.band.src}
            alt={VENUE.images.band.alt}
            sizes="100vw"
            fallbackLabel="Your night · Your way"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/20"
          />

          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff876d]">
              Your night. Your way.
            </p>
            <h2 className="mt-3 max-w-xl text-4xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl">
              Make it <span className="text-[#ff876d]">a good one.</span>
            </h2>
          </div>

          <p className="absolute bottom-4 right-4 z-10 font-mono text-xs text-white/85 sm:right-10">
            {VENUE.images.band.caption}
          </p>
        </section>

        {/* 02. Hours, Drinks & Contact (Structured Editable Placeholders) */}
        <section
          id="hours-drinks"
          aria-labelledby="hours-drinks-heading"
          className="py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-2">
                <p className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
                  02. Essentials
                </p>
              </div>

              <div className="lg:col-span-10">
                <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                      Hours, pours &amp; direct contact
                    </p>
                    <h2
                      id="hours-drinks-heading"
                      className="mt-2 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl"
                    >
                      Plan your stop on Street 136.
                    </h2>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    Sample placeholders shown below — confirm exact venue hours
                    and menu pricing in person.
                  </p>
                </div>

                {/* Hours + Drinks Bento */}
                <div className="mt-8 grid gap-6 lg:grid-cols-12">
                  {/* Opening Hours */}
                  <div className="flex flex-col justify-between border border-[var(--line)] bg-[var(--surface-elevated)] p-6 lg:col-span-5">
                    <div>
                      <div className="flex items-center gap-2.5 text-[var(--accent)]">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text)]">
                          Opening Hours
                        </h3>
                      </div>

                      <dl className="mt-6 divide-y divide-[var(--line)]">
                        {VENUE.hours.map((row) => (
                          <div
                            key={row.days}
                            className="flex items-center justify-between gap-4 py-3.5 text-sm"
                          >
                            <dt className="font-medium text-[var(--text)]">
                              {row.days}
                            </dt>
                            <dd className="font-mono font-semibold tabular-nums text-[var(--accent)]">
                              {row.hours}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="mt-6 border-t border-[var(--line)] pt-4">
                      <p className="text-xs font-semibold text-[var(--text)]">
                        Happy Hour
                      </p>
                      <p className="mt-1 font-mono text-xs text-[var(--muted)]">
                        {VENUE.happyHourPlaceholder}
                      </p>
                    </div>
                  </div>

                  {/* Drink Highlights */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                    {VENUE.drinks.map((drink) => (
                      <article
                        key={drink.index}
                        className="flex flex-col justify-between border border-[var(--line)] bg-[var(--surface-elevated)] p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                              {drink.index}
                            </span>
                            <Wine
                              className="h-4 w-4 text-[var(--muted)]"
                              aria-hidden="true"
                            />
                          </div>
                          <h3 className="mt-3 text-base font-bold text-[var(--text)]">
                            {drink.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                            {drink.detail}
                          </p>
                        </div>
                        <p className="mt-4 border-t border-[var(--line)] pt-3 font-mono text-xs font-semibold tabular-nums text-[var(--text)]">
                          {drink.priceRange}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Contact & Social Channels */}
                <div
                  id="contact"
                  className="mt-6 grid gap-4 border border-[var(--line)] bg-[var(--surface)] p-6 sm:grid-cols-3"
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
                        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{channel.label}</span>
                        </div>
                        <p className="font-mono text-sm font-semibold text-[var(--text)]">
                          {channel.value}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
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

        {/* 03. Find Us + Interactive Copy Address */}
        <LocationSection />

        {/* Closing Callout */}
        <section
          aria-label="Visit Kangaroo Bar"
          className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--accent)] py-20 text-center text-[var(--accent-ink)] sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-6 opacity-15"
            style={{
              ['--logo-ear' as string]: 'currentColor',
              ['--logo-ring' as string]: 'currentColor',
              ['--logo-eye' as string]: 'var(--accent)',
              ['--logo-smile' as string]: 'var(--accent)',
              ['--logo-bar' as string]: 'currentColor',
            }}
          >
            <KangarooMark className="h-36 w-36" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em]">
              Street 136 · Phnom Penh
            </p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
              Don&apos;t just{' '}
              <span className="underline decoration-2 underline-offset-4">
                pass by.
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm font-medium opacity-90 sm:text-base">
              Pull up a stool at No. {VENUE.streetNumber}. Open maps for live
              walking or tuk-tuk directions.
            </p>
            <div className="mt-8">
              <a
                href={VENUE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 bg-[#171315] px-6 py-3.5 text-xs font-bold tracking-wide text-[#f6eddb] transition-opacity hover:opacity-90"
              >
                <span>Come On In</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--bg)] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <a
              href="#top"
              className="flex min-h-11 items-center gap-2.5 whitespace-nowrap"
            >
              <KangarooMark className="h-8 w-8" />
              <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--text)]">
                Kangaroo <span className="text-[var(--accent)]">Bar</span>
              </span>
            </a>

            <p className="font-mono text-xs text-[var(--muted)]">
              {VENUE.fullAddress}
            </p>

            <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
              <a
                href="#about"
                className="py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
              >
                The Bar
              </a>
              <a
                href="#hours-drinks"
                className="py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
              >
                Hours &amp; Drinks
              </a>
              <a
                href="#find-us"
                className="py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
              >
                Directions
              </a>
            </nav>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-[var(--line)] pt-5 text-xs text-[var(--muted)] sm:flex-row sm:items-center">
            <p>© 2026 {VENUE.name}. All rights reserved.</p>
            <p>No. {VENUE.streetNumber}, Street 136 · Phnom Penh</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
