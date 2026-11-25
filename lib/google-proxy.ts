import { NextRequest, NextResponse } from 'next/server';

export const VALID_GOOGLE_ID_REGEX = /^[a-zA-Z0-9_-]{5,128}$/;
const UPSTREAM_TIMEOUT_MS = 12_000;

export function extractBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

export interface GoogleUpstreamResult<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data: T;
  timedOut: boolean;
}

export async function fetchGoogleUpstream<T = Record<string, unknown>>(
  url: string,
  token: string,
  init: Omit<RequestInit, 'headers' | 'signal'> & {
    headers?: Record<string, string>;
  } = {}
): Promise<GoogleUpstreamResult<T>> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    const data = (await res.json().catch(() => ({}))) as T;
    return {
      ok: res.ok,
      status: res.status,
      data,
      timedOut: false,
    };
  } catch (err) {
    const isTimeout =
      err instanceof DOMException &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    return {
      ok: false,
      status: isTimeout ? 504 : 502,
      data: {
        error: isTimeout
          ? 'Google Workspace took too long to respond. Please retry.'
          : 'Unable to reach Google Workspace right now.',
      } as T,
      timedOut: isTimeout,
    };
  }
}

export function upstreamErrorResponse(result: GoogleUpstreamResult): NextResponse {
  return NextResponse.json(result.data, { status: result.status || 502 });
}
