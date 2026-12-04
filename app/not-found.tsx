import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { KangarooMark } from '@/components/KangarooMark';
import { VENUE } from '@/lib/venue';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-16 text-[var(--text)]">
      <div className="w-full max-w-md border border-[var(--line)] bg-[var(--surface-elevated)] p-8 text-center">
        <KangarooMark className="mx-auto h-12 w-12" />
        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          404 · Street 136
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Wrong corner of Daun Penh.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          That page doesn&apos;t exist, but Kangaroo Bar is still at No.{' '}
          {VENUE.streetNumber}, {VENUE.streetName}.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Kangaroo Bar</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
