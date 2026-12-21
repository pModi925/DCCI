import React from 'react';
import { redirect } from 'next/navigation';
import { requireAdminSession } from '@/lib/auth-guard';
import { AdminShell } from '@/components/admin/AdminShell';

export async function AdminGate({ children }: { children: React.ReactNode }) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    redirect('/admin/login');
  }

  return (
    <AdminShell
      userEmail={session.userEmail ?? 'admin@deogharchamber.org'}
      isMockMode={session.isMockMode}
    >
      {children}
    </AdminShell>
  );
}
