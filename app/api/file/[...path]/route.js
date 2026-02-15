import { NextResponse } from 'next/server';
import path from 'path';

export async function GET(request, { params }) {
  const { getAuthUser } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');
  const { readStoredFile } = require('@/lib/storage/index');

  try {
    const filePath = params.path.join('/');
    const isVault = filePath.includes('/vault/');

    if (isVault) {
      const user = getAuthUser();
      if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      if (!filePath.includes('uploads/' + user.id + '/')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const buffer = readStoredFile(filePath);
    if (!buffer) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const ext = path.extname(filePath).toLowerCase();
    const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.txt': 'text/plain', '.md': 'text/markdown' };

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': types[ext] || 'application/octet-stream',
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
