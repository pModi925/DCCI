import { cookies } from 'next/headers';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const DEMO_ADMIN_COOKIE = 'dcci_demo_admin';

export async function requireAdminSession(): Promise<{
  authorized: boolean;
  isMockMode: boolean;
  userEmail: string | null;
}> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const isDemoLoggedIn = cookieStore.get(DEMO_ADMIN_COOKIE)?.value === '1';
    return {
      authorized: isDemoLoggedIn,
      isMockMode: true,
      userEmail: isDemoLoggedIn ? 'admin@deogharchamber.org (Demo Mode)' : null,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { authorized: false, isMockMode: true, userEmail: null };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { authorized: false, isMockMode: false, userEmail: null };
  }

  return {
    authorized: true,
    isMockMode: false,
    userEmail: user.email ?? 'admin@deogharchamber.org',
  };
}
