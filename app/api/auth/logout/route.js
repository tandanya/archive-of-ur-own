import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  cookies().set('auth_token', '', {
    httpOnly: true,
    secure: process.env.PROTOCOL === 'https',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  return NextResponse.json({ success: true });
}
