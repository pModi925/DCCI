import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { DEMO_ADMIN_COOKIE } from '@/lib/auth-guard';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Demo login is disabled when Supabase Auth is configured.' },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ ok: true, mode: 'demo' });
  response.cookies.set(DEMO_ADMIN_COOKIE, '1', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12, // 12 hours
  });
  return response;
}

export async function DELETE() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase?.auth.signOut();
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_ADMIN_COOKIE);
  return response;
}
