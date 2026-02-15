import { NextResponse } from 'next/server';

export async function GET() {
  const { runMigrations } = require('@/lib/db/migrate');
  const { isSetupComplete } = require('@/lib/db/index');
  try {
    runMigrations();
    return NextResponse.json({ setupComplete: isSetupComplete() });
  } catch {
    return NextResponse.json({ setupComplete: false });
  }
}

export async function POST(request) {
  const { v4: uuidv4 } = require('uuid');
  const { getDb, isSetupComplete } = require('@/lib/db/index');
  const { runMigrations } = require('@/lib/db/migrate');
  const { hashPassword } = require('@/lib/auth/password');
  const { signToken } = require('@/lib/auth/jwt');
  const { cookies } = require('next/headers');

  try {
    runMigrations();

    if (isSetupComplete()) {
      return NextResponse.json({ error: 'Setup already completed' }, { status: 403 });
    }

    const body = await request.json();
    const { username, password, displayName } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }
    if (username.length < 3 || username.length > 30) {
      return NextResponse.json({ error: 'Username must be 3-30 characters' }, { status: 400 });
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      return NextResponse.json({ error: 'Username: letters, numbers, hyphens, underscores only' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const db = getDb();
    const userId = uuidv4();
    const hash = await hashPassword(password);

    db.prepare('INSERT INTO users (id, username, display_name, password_hash) VALUES (?, ?, ?, ?)').run(
      userId, username.toLowerCase(), displayName || username, hash
    );

    const token = signToken({ userId, username: username.toLowerCase() });

    cookies().set('auth_token', token, {
      httpOnly: true,
      secure: process.env.PROTOCOL === 'https',
      sameSite: 'lax',
      maxAge: 60 * 60 * parseInt(process.env.JWT_EXPIRY_HOURS || '24'),
      path: '/',
    });

    return NextResponse.json({
      success: true,
      user: { id: userId, username: username.toLowerCase(), displayName: displayName || username },
    }, { status: 201 });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({ error: 'Setup failed: ' + error.message }, { status: 500 });
  }
}
