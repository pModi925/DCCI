import React from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { AdminLoginClient } from '@/components/admin/AdminLoginClient';

export const dynamic = 'force-dynamic';

export default function AdminLoginPage() {
  const supabaseConfigured = isSupabaseConfigured();
  return <AdminLoginClient supabaseConfigured={supabaseConfigured} />;
}
