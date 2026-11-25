'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { KangarooMark } from './KangarooMark';
import { useTheme } from './ThemeProvider';
import { VENUE } from '@/lib/venue';

const NAV_LINKS = [
  { label: 'Essentials', href: '/#hours-drinks' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'Street 136', href: '/#nightlife-guide' },
  { label: 'Find Us', href: '/#find-us' },
  { label: 'Forms', href: '/forms' },
] as const;

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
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
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[76px] lg:gap-8 lg:px-10">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-1 transition-opacity hover:opacity-85"
          >
            <KangarooMark className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--text)]">
              Kangaroo <span className="text-[var(--accent)]">Bar</span>
            </span>
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === '/forms' && pathname?.startsWith('/forms');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-2 text-sm font-medium underline-offset-4 transition-colors hover:text-[var(--text)] hover:underline ${
                    isActive
                      ? 'font-semibold text-[var(--accent)] underline'
                      : 'text-[var(--muted)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-[var(--line)] bg-[var(--surface-elevated)] px-3 text-xs font-semibold tracking-wide text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            <a
              href={VENUE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap bg-[var(--accent)] px-4 text-xs font-bold tracking-wide text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] sm:inline-flex"
            >
              <span>Get Directions</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center border border-[var(--line)] bg-[var(--surface-elevated)] text-[var(--text)] transition-colors hover:border-[var(--accent)] md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]/98 backdrop-blur-md md:hidden"
          >
            <div className="flex h-16 items-center justify-between border-b border-[var(--line)] px-4">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <KangarooMark className="h-8 w-8" />
                <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--text)]">
                  Kangaroo <span className="text-[var(--accent)]">Bar</span>
                </span>
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-[var(--line)] bg-[var(--surface-elevated)] text-[var(--text)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <motion.nav
              aria-label="Mobile sections"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col justify-between px-6 py-8"
            >
              <ul className="space-y-2">
                {NAV_LINKS.map((item, idx) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-12 items-center justify-between border-b border-[var(--line)] py-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[var(--muted)]">
                        0{idx + 1}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="space-y-4 pt-8">
                <p className="text-sm text-[var(--muted)]">
                  {VENUE.fullAddress}
                </p>
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-ink)]"
                >
                  <span>Open in Google Maps</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
