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
    const parentId = searchParams.get('parentId');
    const db = getDb();

    let folders;
    if (parentId) {
      folders = db.prepare('SELECT * FROM folders WHERE user_id = ? AND parent_id = ? ORDER BY name ASC').all(user.id, parentId);
    } else {
      folders = db.prepare('SELECT * FROM folders WHERE user_id = ? AND parent_id IS NULL ORDER BY name ASC').all(user.id);
    }

    return NextResponse.json({ folders });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function POST(request) {
  const { requireAuth } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');
  const { v4: uuidv4 } = require('uuid');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    if (!body.name || body.name.trim() === '') {
      return NextResponse.json({ error: 'Folder name required' }, { status: 400 });
    }

    const db = getDb();
    const folderId = uuidv4();
    db.prepare('INSERT INTO folders (id, user_id, parent_id, name) VALUES (?, ?, ?, ?)').run(
      folderId, user.id, body.parentId || null, body.name.trim()
    );

    const folder = db.prepare('SELECT * FROM folders WHERE id = ?').get(folderId);
    return NextResponse.json({ folder }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
