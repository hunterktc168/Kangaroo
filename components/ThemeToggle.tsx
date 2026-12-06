'use client';

import { useSyncExternalStore } from 'react';
import { BarIcon } from './BarIcon';
import { useTheme } from './ThemeProvider';

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = hydrated ? theme === 'dark' : true;
  const activeLabel = isDark ? 'After Hours' : 'Aperitivo';
  const nextTitle = isDark
    ? 'Switch to Aperitivo light theme'
    : 'Switch to After Hours dark theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={hydrated ? isDark : undefined}
      aria-label={nextTitle}
      title={nextTitle}
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-xs font-medium tracking-wide text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)]"
    >
      <BarIcon
        name="eclipse"
        isDark={isDark}
        className="h-4 w-4 text-[var(--accent-primary)]"
      />
      <span className="hidden whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] sm:inline">
        {hydrated ? activeLabel : 'Theme'}
      </span>
    </button>
  );
}
