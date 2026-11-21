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
  const upstream = await fetch(
    `https://forms.googleapis.com/v1/forms/${safeFormId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    }
  );

  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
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

  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title,
        documentTitle: title,
      },
    }),
  });

  const created = (await createRes.json().catch(() => ({}))) as {
    formId?: string;
    error?: unknown;
  };

  if (!createRes.ok || !created.formId) {
    return NextResponse.json(created, { status: createRes.status || 500 });
  }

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

  if (requests.length > 0) {
    const safeFormId = encodeURIComponent(created.formId);
    const batchRes = await fetch(
      `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          includeFormInResponse: true,
          requests,
        }),
      }
    );

    const batchPayload = (await batchRes.json().catch(() => ({}))) as {
      form?: unknown;
    };
    if (batchRes.ok && batchPayload.form) {
      return NextResponse.json(batchPayload.form, { status: 201 });
    }
  }

  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    formId?: string;
    requests?: unknown[];
  } | null;

  const formId = body?.formId?.trim() ?? '';
  if (!VALID_ID_REGEX.test(formId) || !Array.isArray(body?.requests)) {
    return NextResponse.json(
      { error: 'Valid formId and requests array are required.' },
      { status: 400 }
    );
  }

  const safeFormId = encodeURIComponent(formId);
  const upstream = await fetch(
    `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        includeFormInResponse: true,
        requests: body.requests,
      }),
    }
  );

  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}
