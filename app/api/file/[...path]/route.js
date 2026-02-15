import { NextResponse } from 'next/server';
import path from 'path';

export async function GET(request, { params }) {
  const { getAuthUser } = require('@/lib/auth/middleware');
  const { readStoredFile } = require('@/lib/storage/index');

  try {
    const filePath = params.path.join('/');
    const isVault = filePath.includes('/vault/');
    const isPortfolio = filePath.includes('/portfolio/');

    console.log('[FILE] Request:', filePath, '| isVault:', isVault, '| isPortfolio:', isPortfolio);

    if (isVault) {
      const user = getAuthUser();
      console.log('[FILE] Auth check for vault file. User:', user ? user.id : 'NONE');
      if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      if (!filePath.includes('uploads/' + user.id + '/')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const buffer = readStoredFile(filePath);
    console.log('[FILE] Buffer:', buffer ? buffer.length + ' bytes' : 'NULL (file not found)');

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
      '.txt': 'text/plain; charset=utf-8',
      '.md': 'text/markdown; charset=utf-8',
      '.markdown': 'text/markdown; charset=utf-8',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.ogg': 'video/ogg',
      '.ogv': 'video/ogg',
      '.mov': 'video/quicktime',
      '.json': 'application/json',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.html': 'text/html',
      '.htm': 'text/html',
    };

    const contentType = types[ext] || 'application/octet-stream';
    console.log('[FILE] Serving:', ext, contentType, buffer.length, 'bytes');

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('[FILE] Error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}