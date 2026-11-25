'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

const GMP_QUOTA_EVENT = 'gmp-quota-exceeded';

interface MapsQuotaContextValue {
  quotaExceeded: boolean;
}

const MapsQuotaContext = createContext<MapsQuotaContextValue>({
  quotaExceeded: false,
});

export function isMapsQuotaError(error: unknown): boolean {
  if (!error) return false;

  if (typeof error === 'object') {
    const record = error as Record<string, unknown>;
    const status = record.status ?? record.code;
    if (
      status === 429 ||
      status === 'RESOURCE_EXHAUSTED' ||
      status === 'OVER_QUERY_LIMIT'
    ) {
      return true;
    }
  }

  const text =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : JSON.stringify(error);

  return (
    text.includes('OverQuotaMapError') ||
    text.includes('QuotaExceededError') ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('429')
  );
}

export function triggerMapsQuotaExceeded(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
}

export function MapsQuotaMonitor({ children }: { children: ReactNode }) {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const win = window as Window & { gm_authFailure?: () => void };
    const previousAuthFailure = win.gm_authFailure;
    const origError = console.error;

    win.gm_authFailure = () => {
      window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
      if (typeof previousAuthFailure === 'function') {
        previousAuthFailure();
      }
    };

    console.error = (...args: unknown[]) => {
      origError.apply(console, args);
      const msg = args
        .map((arg) => {
          if (arg instanceof Error) return `${arg.name}: ${arg.message}`;
          return String(arg);
        })
        .join(' ');
      if (
        msg.includes('OverQuotaMapError') ||
        msg.includes('QuotaExceededError')
      ) {
        window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
      }
    };

    const handleQuotaEvent = () => {
      setQuotaExceeded(true);
    };

    window.addEventListener(GMP_QUOTA_EVENT, handleQuotaEvent);

    return () => {
      window.removeEventListener(GMP_QUOTA_EVENT, handleQuotaEvent);
      win.gm_authFailure = previousAuthFailure;
      console.error = origError;
    };
  }, []);

  return (
    <MapsQuotaContext.Provider value={{ quotaExceeded }}>
      {quotaExceeded && (
        <div
          role="alert"
          className="sticky top-0 z-50 border-b border-[var(--warning-border)] bg-[var(--warning-surface)] px-4 py-2.5 text-center text-xs text-[var(--warning)] shadow-sm md:text-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline hover:opacity-80"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {children}
    </MapsQuotaContext.Provider>
  );
}

export function useMapsQuotaExceeded(): boolean {
  return useContext(MapsQuotaContext).quotaExceeded;
}
