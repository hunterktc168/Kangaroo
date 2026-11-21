'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, Copy, MapPin } from 'lucide-react';
import { VENUE } from '@/lib/venue';

export function LocationSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(VENUE.fullAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard API may be blocked in non-secure contexts
      setCopied(false);
    }
  };

  return (
    <section
      id="find-us"
      aria-labelledby="find-us-heading"
      className="border-t border-[var(--line)] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
        <div className="lg:col-span-2">
          <p className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
            03. Find Us
          </p>
        </div>

        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            Your next stop
          </p>
          <h2
            id="find-us-heading"
            className="mt-3 text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl"
          >
            See you at{' '}
            <span className="text-[var(--accent)]">No. {VENUE.streetNumber}.</span>
          </h2>

          <div className="mt-8 flex items-start gap-4 border border-[var(--line)] bg-[var(--surface-elevated)] p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent)] text-[var(--accent)]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide text-[var(--text)]">
                {VENUE.name}
              </p>
              <address className="mt-1 not-italic text-sm leading-relaxed text-[var(--muted)]">
                No. {VENUE.streetNumber}, {VENUE.streetName}
                <br />
                {VENUE.neighborhood}
                <br />
                {VENUE.city}, {VENUE.country}
              </address>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={VENUE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 bg-[var(--accent)] px-5 py-3 text-xs font-bold tracking-wide text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex min-h-11 items-center gap-2 border border-[var(--line)] bg-[var(--surface-elevated)] px-4 py-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>Address Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Address</span>
                </>
              )}
            </button>
          </div>

          <p className="sr-only" aria-live="polite">
            {copied ? 'Venue address copied to clipboard.' : ''}
          </p>
        </div>

        <div className="lg:col-span-5">
          <div
            aria-label="Stylized street grid map of No. 58 Street 136 near Street 5 in Phnom Penh"
            className="relative h-72 overflow-hidden border border-[var(--line)] bg-[var(--surface)] sm:h-80"
          >
            {/* Subtle architectural street grid */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, transparent 0 54px, var(--line) 54px 55px), repeating-linear-gradient(90deg, transparent 0 68px, var(--line) 68px 69px)',
              }}
            />

            {/* Street 136 corridor */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-y border-[var(--accent)] bg-[var(--bg)] py-2 text-center font-mono text-xs font-semibold tracking-[0.16em] text-[var(--text)]"
            >
              STREET 136
            </div>

            {/* Cross street */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-[26%] flex items-center border-x border-[var(--line)] bg-[var(--bg)] px-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)]"
              style={{ writingMode: 'vertical-rl' }}
            >
              STREET 5
            </div>

            {/* Venue pin + badge */}
            <div className="absolute left-[56%] top-[38%] flex -translate-y-1/2 items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] ring-8 ring-[var(--accent)]/20"
              >
                <MapPin className="h-4 w-4" />
              </span>
              <div className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 shadow-sm">
                <p className="text-xs font-bold text-[var(--text)]">
                  {VENUE.name}
                </p>
                <p className="font-mono text-xs font-semibold text-[var(--accent)]">
                  No. {VENUE.streetNumber}
                </p>
              </div>
            </div>

            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-xs text-[var(--muted)]">
              <span>Phnom Penh · Cambodia</span>
              <span>Riverside</span>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
            Stylized neighborhood reference. Use the Google Maps link for live
            turn-by-turn directions to No. {VENUE.streetNumber},{' '}
            {VENUE.streetName}.
          </p>
        </div>
      </div>
    </section>
  );
}
