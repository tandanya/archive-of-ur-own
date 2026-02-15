import { NextResponse } from 'next/server';

export async function POST(request) {
  const { getDb } = require('@/lib/db/index');
  const { verifyPassword } = require('@/lib/auth/password');
  const { signToken } = require('@/lib/auth/jwt');
  const { logAudit } = require('@/lib/auth/middleware');
  const { cookies } = require('next/headers');

  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    const db = getDb();
    const user = db.prepare('SELECT id, username, display_name, password_hash FROM users WHERE username = ?').get(username.toLowerCase());

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      logAudit(user.id, 'LOGIN_FAILED', 'user', user.id);
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = signToken({ userId: user.id, username: user.username });

    cookies().set('auth_token', token, {
      httpOnly: true,
      secure: process.env.PROTOCOL === 'https',
      sameSite: 'lax',
      maxAge: 60 * 60 * parseInt(process.env.JWT_EXPIRY_HOURS || '24'),
      path: '/',
    });

    logAudit(user.id, 'LOGIN_SUCCESS', 'user', user.id);

    return NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username, displayName: user.display_name },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
