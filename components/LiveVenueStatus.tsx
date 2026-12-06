'use client';

import { useSyncExternalStore } from 'react';

type ServicePhase = 'open' | 'last-call' | 'closed';

interface PhnomPenhStatus {
  phase: ServicePhase;
  label: string;
  detail: string;
  timeLabel: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getClosesMinuteForDay(dayIndex: number): number {
  // Fri (5), Sat (6), Sun (0) close at 02:30 next morning; Mon–Thu close at 01:00
  return dayIndex === 5 || dayIndex === 6 || dayIndex === 0 ? 150 : 60;
}

function formatCloseLabel(closeMinutes: number): string {
  const closeHour = String(Math.floor(closeMinutes / 60)).padStart(2, '0');
  const closeMin = String(closeMinutes % 60).padStart(2, '0');
  return `${closeHour}:${closeMin}`;
}

function computePhnomPenhStatus(): PhnomPenhStatus {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Phnom_Penh',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekdayStr =
    parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '17';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00';

  const dayIdx = WEEKDAY_MAP[weekdayStr] ?? 1;
  const hourNum = Number.parseInt(hourStr, 10) % 24;
  const minuteNum = Number.parseInt(minuteStr, 10);
  const currentMinutes = hourNum * 60 + minuteNum;
  const timeLabel = `${String(hourNum).padStart(2, '0')}:${String(minuteNum).padStart(2, '0')} ICT`;

  const openMinutes = 17 * 60; // 17:00 ICT
  const prevDayIdx = (dayIdx + 6) % 7;
  const prevNightClose = getClosesMinuteForDay(prevDayIdx);
  const tonightClose = getClosesMinuteForDay(dayIdx);

  if (currentMinutes < prevNightClose) {
    const closeStr = formatCloseLabel(prevNightClose);
    const isLastCall = prevNightClose - currentMinutes <= 30;
    return {
      phase: isLastCall ? 'last-call' : 'open',
      label: isLastCall ? 'Last Call' : 'Tonight at the Bar',
      detail: isLastCall ? `Closes ${closeStr}` : `Open until ${closeStr}`,
      timeLabel,
    };
  }

  if (currentMinutes >= openMinutes) {
    const closeStr = formatCloseLabel(tonightClose);
    const isAperitivo = currentMinutes < 19 * 60 + 30;
    return {
      phase: 'open',
      label: isAperitivo ? 'Aperitivo Service' : 'Tonight at the Bar',
      detail: `Open until ${closeStr}`,
      timeLabel,
    };
  }

  return {
    phase: 'closed',
    label: 'Tonight at the Bar',
    detail: 'Opens 17:00',
    timeLabel,
  };
}

let cachedSnapshot: string | null = null;

function subscribeClock(callback: () => void): () => void {
  const intervalId = window.setInterval(() => {
    cachedSnapshot = JSON.stringify(computePhnomPenhStatus());
    callback();
  }, 30_000);
  return () => window.clearInterval(intervalId);
}

function getClientClockSnapshot(): string {
  const next = JSON.stringify(computePhnomPenhStatus());
  if (cachedSnapshot !== next) {
    cachedSnapshot = next;
  }
  return cachedSnapshot;
}

function getServerClockSnapshot(): string | null {
  return null;
}

export function LiveVenueStatus({ compact = false }: { compact?: boolean }) {
  const raw = useSyncExternalStore(
    subscribeClock,
    getClientClockSnapshot,
    getServerClockSnapshot
  );

  if (!raw) {
    return (
      <div className="inline-flex items-center gap-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)]">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-[var(--text-secondary)]"
        />
        <span>Tonight at the Bar · Opens 17:00 ICT</span>
      </div>
    );
  }

  const status = JSON.parse(raw) as PhnomPenhStatus;
  const isLive = status.phase === 'open' || status.phase === 'last-call';

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-md font-mono text-xs ${
        compact
          ? 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5'
          : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2'
      }`}
    >
      <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
        {isLive && (
          <span
            aria-hidden="true"
            className="absolute inline-flex h-full w-full rounded-full opacity-70 motion-safe:animate-ping"
            style={{
              backgroundColor:
                status.phase === 'last-call'
                  ? 'var(--accent-primary)'
                  : 'var(--success)',
            }}
          />
        )}
        <span
          aria-hidden="true"
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              status.phase === 'open'
                ? 'var(--success)'
                : status.phase === 'last-call'
                  ? 'var(--accent-primary)'
                  : 'var(--text-secondary)',
          }}
        />
      </span>

      <span className="font-semibold text-[var(--text-primary)]">
        {status.label}
      </span>
      <span aria-hidden="true" className="text-[var(--text-secondary)]">
        ·
      </span>
      <span className="tabular-nums text-[var(--text-secondary)]">
        {status.detail}
      </span>
      <span aria-hidden="true" className="text-[var(--text-secondary)]">
        ·
      </span>
      <span className="tabular-nums text-[var(--text-secondary)]">
        {status.timeLabel}
      </span>
    </div>
  );
}
