import { NextResponse } from 'next/server';

export async function GET() {
  const { getAuthUser } = require('@/lib/auth/middleware');
  try {
    const user = getAuthUser();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}