'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarClock, Check, Clock, X } from 'lucide-react';
import { VENUE } from '@/lib/venue';
import { LiveVenueStatus } from './LiveVenueStatus';
import { BarIcon } from './BarIcon';

const PARTY_SIZES = ['2 Guests', '4 Guests', '6+ Booth'] as const;
const ARRIVAL_TIMES = ['17:30', '19:30', '21:30', '23:00'] as const;

interface ReservationConfirmation {
  guestName: string;
  partySize: string;
  arrivalTime: string;
  code: string;
}

function HoursAndReservationContent({
  partySize,
  arrivalTime,
  guestName,
  confirmation,
  onPartySizeChange,
  onArrivalTimeChange,
  onGuestNameChange,
  onSubmit,
  onResetConfirmation,
}: {
  partySize: string;
  arrivalTime: string;
  guestName: string;
  confirmation: ReservationConfirmation | null;
  onPartySizeChange: (val: string) => void;
  onArrivalTimeChange: (val: string) => void;
  onGuestNameChange: (val: string) => void;
  onSubmit: (event: FormEvent) => void;
  onResetConfirmation: () => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-6">
      {/* Hours Block */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[var(--accent-primary)]">
            <Clock className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Service Hours
            </h3>
          </div>
          <BarIcon
            name="nick-nora"
            className="h-5 w-5 text-[var(--text-secondary)]"
          />
        </div>

        <div className="mt-3">
          <LiveVenueStatus compact />
        </div>

        <dl className="mt-4 divide-y divide-[var(--border-hairline)]">
          {VENUE.hours.map((row) => (
            <div
              key={row.days}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <dt className="font-medium text-[var(--text-primary)]">
                {row.days}
              </dt>
              <dd className="font-mono text-xs font-medium tabular-nums text-[var(--accent-primary)]">
                {row.hours}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-3 border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]">
          {VENUE.aperitivoWindow}
        </p>
      </div>

      {/* Table Hold / Reservation Block */}
      <div
        id="reserve"
        className="border-t border-[var(--border-hairline)] pt-5"
      >
        <div className="flex items-center gap-2">
          <CalendarClock
            className="h-4 w-4 text-[var(--accent-primary)]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <h4 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
            Hold a Velvet Booth
          </h4>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Walk-ins welcome at the brass rail. Request an evening table hold
          below.
        </p>

        {confirmation ? (
          <div
            role="status"
            className="mt-4 rounded-md border border-[var(--accent-primary)] bg-[var(--accent-muted)] p-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <Check
                className="h-4 w-4 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <span>Table Hold Logged · {confirmation.code}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Held for{' '}
              <strong className="text-[var(--text-primary)]">
                {confirmation.guestName}
              </strong>{' '}
              ({confirmation.partySize}) at{' '}
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                {confirmation.arrivalTime} ICT
              </span>
              . Mention your code at No. 58.
            </p>
            <button
              type="button"
              onClick={onResetConfirmation}
              className="mt-3 min-h-11 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              Modify Request
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-4 space-y-3.5">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Party Size
              </span>
              <div
                role="group"
                aria-label="Party size"
                className="mt-1.5 grid grid-cols-3 gap-1.5"
              >
                {PARTY_SIZES.map((size) => {
                  const selected = partySize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onPartySizeChange(size)}
                      className={`min-h-11 rounded-md border px-2 text-xs font-medium transition-colors duration-150 ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Arrival (ICT)
              </span>
              <div
                role="group"
                aria-label="Arrival time"
                className="mt-1.5 grid grid-cols-4 gap-1.5"
              >
                {ARRIVAL_TIMES.map((slot) => {
                  const selected = arrivalTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onArrivalTimeChange(slot)}
                      className={`min-h-11 rounded-md border font-mono text-xs tabular-nums transition-colors duration-150 ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] font-semibold text-[var(--accent-ink)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="reservation-guest-name"
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]"
              >
                Name for the Door List
              </label>
              <input
                id="reservation-guest-name"
                type="text"
                required
                minLength={2}
                value={guestName}
                onChange={(e) => onGuestNameChange(e.target.value)}
                placeholder="e.g. Sokha / Alex"
                className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex min-h-11 w-full items-center justify-center rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
            >
              Request Table Hold
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function HoursReservationSheet() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [partySize, setPartySize] = useState<string>(PARTY_SIZES[0]);
  const [arrivalTime, setArrivalTime] = useState<string>(ARRIVAL_TIMES[1]);
  const [guestName, setGuestName] = useState('');
  const [confirmation, setConfirmation] =
    useState<ReservationConfirmation | null>(null);

  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpenRequest = () => {
      if (window.innerWidth < 768) {
        setSheetOpen(true);
      } else {
        document
          .getElementById('hours-drinks')
          ?.scrollIntoView({ behavior: 'smooth' });
      }
    };

    window.addEventListener('kangaroo-open-reservation', handleOpenRequest);
    return () =>
      window.removeEventListener(
        'kangaroo-open-reservation',
        handleOpenRequest
      );
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSheetOpen(false);
        triggerButtonRef.current?.focus();
        return;
      }

      if (event.key === 'Tab' && sheetRef.current) {
        const focusable = sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sheetOpen]);

  const handleCloseSheet = () => {
    setSheetOpen(false);
    triggerButtonRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = guestName.trim();
    if (cleaned.length < 2) return;
    const codeSuffix = String(
      (cleaned.length * 137 + arrivalTime.charCodeAt(0) * 19) % 900 + 100
    );
    setConfirmation({
      guestName: cleaned,
      partySize,
      arrivalTime,
      code: `K136-${codeSuffix}`,
    });
  };

  return (
    <div className="lg:col-span-5">
      {/* Desktop & Tablet Editorial Panel (>= 768px) */}
      <div className="hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:block">
        <HoursAndReservationContent
          partySize={partySize}
          arrivalTime={arrivalTime}
          guestName={guestName}
          confirmation={confirmation}
          onPartySizeChange={setPartySize}
          onArrivalTimeChange={setArrivalTime}
          onGuestNameChange={setGuestName}
          onSubmit={handleSubmit}
          onResetConfirmation={() => setConfirmation(null)}
        />
      </div>

      {/* Mobile Compact Summary + Bottom Sheet Trigger (< 768px) */}
      <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--accent-primary)]">
            <Clock className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
              Hours &amp; Reservations
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            17:00 – Late
          </span>
        </div>

        <div className="mt-3">
          <LiveVenueStatus compact />
        </div>

        <dl className="mt-4 divide-y divide-[var(--border-hairline)]">
          {VENUE.hours.map((row) => (
            <div
              key={row.days}
              className="flex items-center justify-between gap-4 py-2.5 text-xs"
            >
              <dt className="font-medium text-[var(--text-primary)]">
                {row.days}
              </dt>
              <dd className="font-mono tabular-nums text-[var(--accent-primary)]">
                {row.hours}
              </dd>
            </div>
          ))}
        </dl>

        <button
          ref={triggerButtonRef}
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-expanded={sheetOpen}
          aria-controls="mobile-hours-reservation-sheet"
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
        >
          <CalendarClock className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          <span>Reserve a Table &amp; Full Hours</span>
        </button>
      </div>

      {/* Mobile Slide-Up Bottom Sheet (< 768px) */}
      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleCloseSheet}
            className="fixed inset-0 z-50 flex items-end bg-black/65 backdrop-blur-xs md:hidden"
          >
            <motion.div
              ref={sheetRef}
              id="mobile-hours-reservation-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Opening hours and table reservation"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[88vh] w-full overflow-y-auto rounded-t-lg border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-5 pb-8 pt-3"
            >
              {/* Drag Handle */}
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border-hairline)]"
              />

              <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-primary)]">
                  No. {VENUE.streetNumber} · Street 136
                </p>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleCloseSheet}
                  aria-label="Close hours and reservation sheet"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <HoursAndReservationContent
                partySize={partySize}
                arrivalTime={arrivalTime}
                guestName={guestName}
                confirmation={confirmation}
                onPartySizeChange={setPartySize}
                onArrivalTimeChange={setArrivalTime}
                onGuestNameChange={setGuestName}
                onSubmit={handleSubmit}
                onResetConfirmation={() => setConfirmation(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
