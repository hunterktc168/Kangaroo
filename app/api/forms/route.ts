import { NextRequest, NextResponse } from 'next/server';
import {
  VALID_GOOGLE_ID_REGEX,
  extractBearerToken,
  fetchGoogleUpstream,
} from '@/lib/google-proxy';

async function trashOrphanedForm(formId: string, token: string): Promise<void> {
  await fetchGoogleUpstream(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(formId)}`,
    token,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true }),
    }
  );
}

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

  const result = await fetchGoogleUpstream(
    `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}`,
    token
  );
  return NextResponse.json(result.data, { status: result.status });
}

export async function POST(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    title?: string;
    description?: string;
    items?: unknown[];
  } | null;

  const title = body?.title?.trim() || 'Kangaroo Bar — Untitled Form';
  const description = body?.description?.trim() ?? '';
  const starterItems = Array.isArray(body?.items) ? body.items : [];

  const createRes = await fetchGoogleUpstream<{
    formId?: string;
    error?: unknown;
  }>('https://forms.googleapis.com/v1/forms', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      info: {
        title,
        documentTitle: title,
      },
    }),
  });

  if (!createRes.ok || !createRes.data.formId) {
    return NextResponse.json(createRes.data, {
      status: createRes.status || 500,
    });
  }

  const created = createRes.data;
  const requests: Record<string, unknown>[] = [];
  if (description) {
    requests.push({
      updateFormInfo: {
        info: { description },
        updateMask: 'description',
      },
    });
  }

  starterItems.forEach((item, index) => {
    requests.push({
      createItem: {
        item,
        location: { index },
      },
    });
  });

  if (requests.length === 0) {
    return NextResponse.json(created, { status: 201 });
  }

  const safeFormId = encodeURIComponent(created.formId!);
  const batchRes = await fetchGoogleUpstream<{
    form?: unknown;
    error?: unknown;
  }>(`https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests,
    }),
  });

  if (!batchRes.ok || !batchRes.data.form) {
    await trashOrphanedForm(created.formId!, token);
    return NextResponse.json(
      batchRes.data.error
        ? batchRes.data
        : {
            error:
              'Failed to populate starter questions. Rolled back blank form.',
          },
      { status: batchRes.status || 502 }
    );
  }

  return NextResponse.json(batchRes.data.form, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    formId?: string;
    requests?: unknown[];
    requiredRevisionId?: string;
  } | null;

  const formId = body?.formId?.trim() ?? '';
  if (
    !VALID_GOOGLE_ID_REGEX.test(formId) ||
    !Array.isArray(body?.requests) ||
    body.requests.length === 0
  ) {
    return NextResponse.json(
      { error: 'Valid formId and non-empty requests array are required.' },
      { status: 400 }
    );
  }

  const upstreamBody: Record<string, unknown> = {
    includeFormInResponse: true,
    requests: body.requests,
  };

  if (body.requiredRevisionId?.trim()) {
    upstreamBody.writeControl = {
      requiredRevisionId: body.requiredRevisionId.trim(),
    };
  }

  const result = await fetchGoogleUpstream(
    `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}:batchUpdate`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(upstreamBody),
    }
  );

  return NextResponse.json(result.data, { status: result.status });
}
