'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { KangarooMark } from '@/components/KangarooMark';

function isChunkError(error: Error): boolean {
  const text = `${error.name} ${error.message}`;
  return (
    text.includes('ChunkLoadError') ||
    text.includes('Loading chunk') ||
    text.includes('Failed to fetch dynamically imported module')
  );
}

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error boundary:', error);
  }, [error]);

  const chunkMismatch = isChunkError(error);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-16 text-[var(--text)]">
      <div className="w-full max-w-md border border-[var(--line)] bg-[var(--surface-elevated)] p-8 text-center">
        <KangarooMark className="mx-auto h-12 w-12" />
        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          {chunkMismatch ? 'App Updated' : 'Something Went Wrong'}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          {chunkMismatch
            ? 'A fresh build is ready.'
            : 'Unable to load this view.'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          {chunkMismatch
            ? 'Your browser cached an older page bundle. Reload once to fetch the latest version.'
            : 'An unexpected error interrupted this screen. Retry below or head back to Kangaroo Bar home.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (chunkMismatch) {
                window.location.reload();
              } else {
                reset();
              }
            }}
            className="inline-flex min-h-11 items-center gap-2 bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{chunkMismatch ? 'Reload Page' : 'Try Again'}</span>
          </button>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
