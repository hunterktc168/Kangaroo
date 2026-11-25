import type {
  DriveFormFile,
  GoogleForm,
  GoogleFormResponse,
} from '@/lib/forms-types';
import {
  clearCachedAccessToken,
  getCachedAccessToken,
} from '@/lib/workspace-auth';

export type WorkspaceErrorCode =
  | 'UNAUTHORIZED'
  | 'CONFLICT'
  | 'NETWORK'
  | 'UPSTREAM';

export class WorkspaceApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: WorkspaceErrorCode
  ) {
    super(message);
    this.name = 'WorkspaceApiError';
  }
}

async function requestJson<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 15_000
): Promise<T> {
  const token = getCachedAccessToken();
  if (!token) {
    throw new WorkspaceApiError(
      'Your Google Workspace session expired. Reconnect to continue.',
      401,
      'UNAUTHORIZED'
    );
  }

  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(
    () => timeoutController.abort(),
    timeoutMs
  );
  const externalSignal = init.signal;
  const onExternalAbort = () => timeoutController.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(url, {
      ...init,
      signal: timeoutController.signal,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string } | string;
      };
      const rawMessage =
        typeof body.error === 'string'
          ? body.error
          : body.error?.message || `Request failed (${res.status})`;

      if (res.status === 401) {
        clearCachedAccessToken();
        throw new WorkspaceApiError(
          'Your Google Workspace session expired. Sign back in to keep your unsaved edits.',
          401,
          'UNAUTHORIZED'
        );
      }

      if (res.status === 409 || res.status === 412) {
        throw new WorkspaceApiError(
          'This form was updated elsewhere. Refresh to load the latest revision before saving.',
          res.status,
          'CONFLICT'
        );
      }

      throw new WorkspaceApiError(rawMessage, res.status, 'UPSTREAM');
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof WorkspaceApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (externalSignal?.aborted) {
        throw err;
      }
      throw new WorkspaceApiError(
        'Request timed out while contacting Google Workspace. Please retry.',
        408,
        'NETWORK'
      );
    }
    throw new WorkspaceApiError(
      typeof navigator !== 'undefined' && !navigator.onLine
        ? 'You appear to be offline. Check your connection and retry.'
        : 'Network error communicating with Google Workspace.',
      0,
      'NETWORK'
    );
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export const formsClient = {
  listDriveForms: (search = '', signal?: AbortSignal) => {
    const qs = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
    return requestJson<{ files?: DriveFormFile[] }>(`/api/drive${qs}`, {
      signal,
    });
  },
  getForm: (formId: string, signal?: AbortSignal) =>
    requestJson<GoogleForm>(
      `/api/forms?formId=${encodeURIComponent(formId)}`,
      { signal }
    ),
  getResponses: (formId: string, signal?: AbortSignal) =>
    requestJson<{
      responses?: GoogleFormResponse[];
      nextPageToken?: string | null;
      truncated?: boolean;
    }>(`/api/forms/responses?formId=${encodeURIComponent(formId)}`, {
      signal,
    }),
  createForm: (payload: {
    title: string;
    description: string;
    items: unknown[];
  }) =>
    requestJson<GoogleForm>('/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  batchUpdateForm: (
    formId: string,
    requests: Record<string, unknown>[],
    requiredRevisionId?: string
  ) =>
    requestJson<{ form?: GoogleForm }>('/api/forms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formId, requests, requiredRevisionId }),
    }),
  trashForm: (fileId: string) =>
    requestJson(`/api/drive?fileId=${encodeURIComponent(fileId)}`, {
      method: 'DELETE',
    }),
};
