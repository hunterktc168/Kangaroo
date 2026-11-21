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

  const search = req.nextUrl.searchParams.get('q')?.trim() ?? '';
  const escapedSearch = search.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  const queryParts = [
    "mimeType='application/vnd.google-apps.form'",
    'trashed=false',
  ];
  if (escapedSearch) {
    queryParts.push(`name contains '${escapedSearch}'`);
  }

  const params = new URLSearchParams({
    q: queryParts.join(' and '),
    fields: 'files(id,name,modifiedTime,webViewLink,owners(displayName))',
    orderBy: 'modifiedTime desc',
    pageSize: '40',
  });

  const upstream = await fetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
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

export async function PATCH(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    fileId?: string;
    name?: string;
  } | null;

  const fileId = body?.fileId?.trim() ?? '';
  const name = body?.name?.trim() ?? '';

  if (!VALID_ID_REGEX.test(fileId) || !name) {
    return NextResponse.json(
      { error: 'Valid fileId and non-empty name are required.' },
      { status: 400 }
    );
  }

  const safeFileId = encodeURIComponent(fileId);
  const upstream = await fetch(
    `https://www.googleapis.com/drive/v3/files/${safeFileId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name }),
    }
  );

  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}

export async function DELETE(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fileId = req.nextUrl.searchParams.get('fileId')?.trim() ?? '';
  if (!VALID_ID_REGEX.test(fileId)) {
    return NextResponse.json(
      { error: 'Valid fileId is required.' },
      { status: 400 }
    );
  }

  // Move to Google Drive Trash rather than hard-deleting permanently
  const safeFileId = encodeURIComponent(fileId);
  const upstream = await fetch(
    `https://www.googleapis.com/drive/v3/files/${safeFileId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trashed: true }),
    }
  );

  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}
