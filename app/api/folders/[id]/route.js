import { NextResponse } from 'next/server';

export async function DELETE(request, { params }) {
  const { requireAuth, logAudit } = require('@/lib/auth/middleware');
  const { getDb } = require('@/lib/db/index');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const folder = db.prepare('SELECT * FROM folders WHERE id = ? AND user_id = ?').get(params.id, user.id);
    if (!folder) return NextResponse.json({ error: 'Folder not found' }, { status: 404 });

    // Move all files in this folder to root
    db.prepare('UPDATE archives SET folder_id = NULL, updated_at = CURRENT_TIMESTAMP WHERE folder_id = ? AND user_id = ?').run(params.id, user.id);

    // Move all subfolders to root
    db.prepare('UPDATE folders SET parent_id = NULL WHERE parent_id = ? AND user_id = ?').run(params.id, user.id);

    // Delete the folder
    db.prepare('DELETE FROM folders WHERE id = ? AND user_id = ?').run(params.id, user.id);

    logAudit(user.id, 'FOLDER_DELETE', 'folder', params.id, folder.name);

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Folder delete error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}