import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  const { requireAuth } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const archive = db.prepare('SELECT * FROM archives WHERE id = ? AND user_id = ?').get(params.id, user.id);
    if (!archive) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ archive });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { requireAuth, logAudit } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');
  const { moveFile } = require('@/lib/storage/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const archive = db.prepare('SELECT * FROM archives WHERE id = ? AND user_id = ?').get(params.id, user.id);
    if (!archive) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await request.json();
    const updates = {};

    if (body.title !== undefined) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.visibility !== undefined) updates.visibility = body.visibility;
    if (body.folder_id !== undefined) updates.folder_id = body.folder_id === '' ? null : body.folder_id;

    if (updates.visibility && updates.visibility !== archive.visibility) {
      try {
        const newPath = moveFile(archive.file_path, updates.visibility);
        updates.file_path = newPath;
      } catch (err) {
        console.error('File move error:', err);
      }
      logAudit(user.id, 'VISIBILITY_CHANGE', 'archive', params.id, archive.visibility + ' -> ' + updates.visibility);
    }

    if (Object.keys(updates).length > 0) {
      const setClause = Object.keys(updates).map((k) => k + ' = ?').join(', ');
      db.prepare('UPDATE archives SET ' + setClause + ', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?')
        .run(...Object.values(updates), params.id, user.id);
    }

    const updated = db.prepare('SELECT * FROM archives WHERE id = ?').get(params.id);
    return NextResponse.json({ archive: updated });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { requireAuth, logAudit } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');
  const { deleteStoredFile } = require('@/lib/storage/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const archive = db.prepare('SELECT * FROM archives WHERE id = ? AND user_id = ?').get(params.id, user.id);
    if (!archive) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    deleteStoredFile(archive.file_path);
    db.prepare('DELETE FROM archives WHERE id = ?').run(params.id);
    logAudit(user.id, 'FILE_DELETE', 'archive', params.id, archive.title);

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}