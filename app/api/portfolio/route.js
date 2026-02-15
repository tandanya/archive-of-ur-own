import { NextResponse } from 'next/server';

export async function GET(request) {
  const { getDb } = require('@/lib/db/index');
  const { runMigrations } = require('@/lib/db/migrate');

  try {
    runMigrations();
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    if (!username) {
      return NextResponse.json({ error: 'Username required' }, { status: 400 });
    }

    const db = getDb();
    const user = db.prepare('SELECT id, username, display_name, bio FROM users WHERE username = ?').get(username.toLowerCase());
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const items = db.prepare(
      "SELECT a.id, a.title, a.description, a.file_path, a.file_type, a.mime_type, a.file_size, a.folder_id, a.created_at, f.name as folder_name FROM archives a LEFT JOIN folders f ON a.folder_id = f.id WHERE a.user_id = ? AND a.visibility = 'public' ORDER BY a.created_at DESC"
    ).all(user.id);

    const folders = db.prepare(
      "SELECT DISTINCT f.id, f.name FROM folders f INNER JOIN archives a ON a.folder_id = f.id WHERE a.user_id = ? AND a.visibility = 'public' ORDER BY f.name ASC"
    ).all(user.id);

    var rootCount = 0;
    for (var i = 0; i < items.length; i++) {
      if (!items[i].folder_id) rootCount++;
    }

    return NextResponse.json({
      profile: { username: user.username, displayName: user.display_name, bio: user.bio },
      items: items,
      folders: folders,
      rootCount: rootCount,
    });
  } catch (error) {
    console.error('Portfolio error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}