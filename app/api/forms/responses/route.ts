import { NextRequest, NextResponse } from 'next/server';
import {
  VALID_GOOGLE_ID_REGEX,
  extractBearerToken,
  fetchGoogleUpstream,
} from '@/lib/google-proxy';

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formId = req.nextUrl.searchParams.get('formId')?.trim() ?? '';
  if (!VALID_GOOGLE_ID_REGEX.test(formId)) {
    return NextResponse.json(
      { error: 'Valid formId is required.' },
      { status: 400 }
    );
  }

  const safeFormId = encodeURIComponent(formId);
  const allResponses: unknown[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 5; page += 1) {
    const params = new URLSearchParams({ pageSize: '100' });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const result = await fetchGoogleUpstream<{
      responses?: unknown[];
      nextPageToken?: string;
      error?: unknown;
    }>(
      `https://forms.googleapis.com/v1/forms/${safeFormId}/responses?${params.toString()}`,
      token
    );

    if (!result.ok) {
      return NextResponse.json(result.data, { status: result.status });
    }

    if (Array.isArray(result.data.responses)) {
      allResponses.push(...result.data.responses);
    }

    if (!result.data.nextPageToken) {
      pageToken = undefined;
      break;
    }
    pageToken = result.data.nextPageToken;
  }

  return NextResponse.json(
    {
      responses: allResponses,
      nextPageToken: pageToken ?? null,
      truncated: Boolean(pageToken),
    },
    { status: 200 }
  );
}
