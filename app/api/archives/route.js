import { NextResponse } from 'next/server';

export async function GET(request) {
  const { requireAuth } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const folderId = searchParams.get('folderId');
    const search = searchParams.get('search');
    const visibility = searchParams.get('visibility');

    const db = getDb();
    let query = 'SELECT * FROM archives WHERE user_id = ?';
    const params = [user.id];

    if (folderId === 'root') {
      query += ' AND folder_id IS NULL';
    } else if (folderId) {
      query += ' AND folder_id = ?';
      params.push(folderId);
    }

    if (visibility) {
      query += ' AND visibility = ?';
      params.push(visibility);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push('%' + search + '%', '%' + search + '%');
    }

    query += ' ORDER BY created_at DESC';

    const archives = db.prepare(query).all(...params);
    return NextResponse.json({ archives });
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch archives' }, { status: 500 });
  }
}
