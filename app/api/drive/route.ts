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

  const search = (req.nextUrl.searchParams.get('q')?.trim() ?? '').slice(0, 120);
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

  const result = await fetchGoogleUpstream(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    token
  );
  return NextResponse.json(result.data, { status: result.status });
}

export async function PATCH(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    fileId?: unknown;
    name?: unknown;
  } | null;

  const fileId = typeof body?.fileId === 'string' ? body.fileId.trim() : '';
  const name = typeof body?.name === 'string' ? body.name.trim() : '';

  if (!VALID_GOOGLE_ID_REGEX.test(fileId) || !name) {
    return NextResponse.json(
      { error: 'Valid fileId and non-empty name are required.' },
      { status: 400 }
    );
  }

  const result = await fetchGoogleUpstream(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    token,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    }
  );

  return NextResponse.json(result.data, { status: result.status });
}

export async function DELETE(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fileId = req.nextUrl.searchParams.get('fileId')?.trim() ?? '';
  if (!VALID_GOOGLE_ID_REGEX.test(fileId)) {
    return NextResponse.json(
      { error: 'Valid fileId is required.' },
      { status: 400 }
    );
  }

  // Move to Google Drive Trash rather than hard-deleting permanently
  const result = await fetchGoogleUpstream(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    token,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true }),
    }
  );

  return NextResponse.json(result.data, { status: result.status });
}
