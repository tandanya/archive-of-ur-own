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
      "SELECT id, title, description, file_path, file_type, mime_type, file_size, created_at FROM archives WHERE user_id = ? AND visibility = 'public' ORDER BY created_at DESC"
    ).all(user.id);

    return NextResponse.json({
      profile: { username: user.username, displayName: user.display_name, bio: user.bio },
      items,
    });
  } catch (error) {
    console.error('Portfolio error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}