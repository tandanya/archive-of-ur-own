import { NextResponse } from 'next/server';

export async function PUT(request) {
  const { requireAuth, logAudit } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { ids, folder_id } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'No archive IDs provided' }, { status: 400 });
    }

    const db = getDb();
    const folderId = folder_id === '' || folder_id === undefined ? null : folder_id;

    if (folderId) {
      const folder = db.prepare('SELECT id FROM folders WHERE id = ? AND user_id = ?').get(folderId, user.id);
      if (!folder) return NextResponse.json({ error: 'Folder not found' }, { status: 404 });
    }

    const stmt = db.prepare('UPDATE archives SET folder_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?');
    const moveMany = db.transaction(function(archiveIds) {
      var moved = 0;
      for (var i = 0; i < archiveIds.length; i++) {
        var result = stmt.run(folderId, archiveIds[i], user.id);
        if (result.changes > 0) moved++;
      }
      return moved;
    });

    const moved = moveMany(ids);
    logAudit(user.id, 'BATCH_MOVE', 'archive', null, moved + ' files moved');

    return NextResponse.json({ moved });
  } catch (error) {
    console.error('Batch move error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { requireAuth, logAudit } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');
  const { deleteStoredFile } = require('@/lib/storage/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { ids } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'No archive IDs provided' }, { status: 400 });
    }

    const db = getDb();
    var deleted = 0;

    for (var i = 0; i < ids.length; i++) {
      var archive = db.prepare('SELECT * FROM archives WHERE id = ? AND user_id = ?').get(ids[i], user.id);
      if (archive) {
        deleteStoredFile(archive.file_path);
        db.prepare('DELETE FROM archives WHERE id = ?').run(ids[i]);
        deleted++;
      }
    }

    logAudit(user.id, 'BATCH_DELETE', 'archive', null, deleted + ' files deleted');
    return NextResponse.json({ deleted });
  } catch (error) {
    console.error('Batch delete error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}