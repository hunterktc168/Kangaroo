'use client';

import { useSyncExternalStore } from 'react';
import { Clock } from 'lucide-react';

interface PhnomPenhStatus {
  isOpen: boolean;
  headline: string;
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
    const closeHour = String(Math.floor(prevNightClose / 60)).padStart(2, '0');
    const closeMin = String(prevNightClose % 60).padStart(2, '0');
    return {
      isOpen: true,
      headline: `Open Now · Closes ${closeHour}:${closeMin}`,
      timeLabel,
    };
  }

  if (currentMinutes >= openMinutes) {
    const closeHour = String(Math.floor(tonightClose / 60)).padStart(2, '0');
    const closeMin = String(tonightClose % 60).padStart(2, '0');
    return {
      isOpen: true,
      headline: `Open Now · Closes ${closeHour}:${closeMin}`,
      timeLabel,
    };
  }

  return {
    isOpen: false,
    headline: 'Closed · Opens 17:00',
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
      <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--muted)]">
        <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        <span>Evenings from 17:00 ICT (Placeholder schedule)</span>
      </div>
    );
  }

  const status = JSON.parse(raw) as PhnomPenhStatus;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs ${
        compact ? '' : 'border border-[var(--line)] bg-[var(--surface-elevated)] px-3 py-2'
      }`}
    >
      <Clock
        className={`h-3.5 w-3.5 shrink-0 ${
          status.isOpen ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
        }`}
        aria-hidden="true"
      />
      <span
        className={`font-semibold ${
          status.isOpen ? 'text-[var(--text)]' : 'text-[var(--muted)]'
        }`}
      >
        {status.headline}
      </span>
      <span aria-hidden="true" className="text-[var(--muted)]">
        ·
      </span>
      <span className="tabular-nums text-[var(--muted)]">
        Phnom Penh {status.timeLabel}
      </span>
    </div>
  );
}
