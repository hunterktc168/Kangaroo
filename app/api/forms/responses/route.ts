import { NextRequest, NextResponse } from 'next/server';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{5,128}$/;

function extractBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formId = req.nextUrl.searchParams.get('formId')?.trim() ?? '';
  if (!VALID_ID_REGEX.test(formId)) {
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

    const upstream = await fetch(
      `https://forms.googleapis.com/v1/forms/${safeFormId}/responses?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    );

    const payload = (await upstream.json().catch(() => ({}))) as {
      responses?: unknown[];
      nextPageToken?: string;
      error?: unknown;
    };

    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }

    if (Array.isArray(payload.responses)) {
      allResponses.push(...payload.responses);
    }

    if (!payload.nextPageToken) {
      break;
    }
    pageToken = payload.nextPageToken;
  }

  return NextResponse.json({ responses: allResponses }, { status: 200 });
}
