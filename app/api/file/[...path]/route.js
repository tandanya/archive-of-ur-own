import { NextResponse } from 'next/server';
import path from 'path';

export async function GET(request, { params }) {
  const { getAuthUser } = require('@/lib/auth/middleware');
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
    const types = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.pdf': 'application/pdf',
      '.txt': 'text/plain',
      '.md': 'text/markdown',
      '.markdown': 'text/markdown',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.ogg': 'video/ogg',
      '.ogv': 'video/ogg',
      '.mov': 'video/quicktime',
    };

    const contentType = types[ext] || 'application/octet-stream';

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'private, max-age=3600',
        'Accept-Ranges': 'bytes',
      },
    });
  } catch (error) {
    console.error('File serve error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}