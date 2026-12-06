'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { KangarooMark } from './KangarooMark';
import { ThemeToggle } from './ThemeToggle';
import { VENUE } from '@/lib/venue';

const NAV_LINKS = [
  { label: 'Cocktails', href: '/#hours-drinks' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'Street 136', href: '/#nightlife-guide' },
  { label: 'Find Us', href: '/#find-us' },
  { label: 'Forms', href: '/forms' },
] as const;

export function Header() {
  const pathname = usePathname();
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

  const triggerReservation = () => {
    if (typeof window !== 'undefined' && pathname === '/') {
      window.dispatchEvent(new CustomEvent('kangaroo-open-reservation'));
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[76px] lg:gap-8 lg:px-10">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-1 transition-opacity hover:opacity-85"
          >
            <KangarooMark className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
            <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Kangaroo <span className="italic text-[var(--accent-primary)]">Bar</span>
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
                  className={`min-h-11 inline-flex items-center whitespace-nowrap shrink-0 py-2 text-sm font-medium underline-offset-4 transition-colors duration-150 hover:text-[var(--text-primary)] hover:underline ${
                    isActive
                      ? 'font-semibold text-[var(--accent-primary)] underline'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {pathname === '/' ? (
              <a
                href="#reserve"
                onClick={triggerReservation}
                className="hidden min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)] sm:inline-flex"
              >
                <span>Reserve Table</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href="/#reserve"
                className="hidden min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)] sm:inline-flex"
              >
                <span>Reserve Table</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] md:hidden"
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
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)]/98 backdrop-blur-md md:hidden"
          >
            <div className="flex h-16 items-center justify-between border-b border-[var(--border-hairline)] px-4">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center gap-2.5"
              >
                <KangarooMark className="h-8 w-8" />
                <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Kangaroo{' '}
                  <span className="italic text-[var(--accent-primary)]">Bar</span>
                </span>
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <motion.nav
              aria-label="Mobile sections"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.16 }}
              className="flex flex-1 flex-col justify-between px-6 py-8"
            >
              <ul className="space-y-1">
                {NAV_LINKS.map((item, idx) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-12 items-center justify-between border-b border-[var(--border-hairline)] py-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                        0{idx + 1}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="space-y-4 pt-8">
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  {VENUE.fullAddress}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    triggerReservation();
                  }}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 text-sm font-semibold text-[var(--accent-ink)]"
                >
                  <span>Reserve &amp; View Hours</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
