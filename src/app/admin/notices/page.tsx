import React from 'react';
import { AdminGate } from '@/components/admin/AdminGate';
import { getNotices } from '@/lib/data-service';
import { NoticesManagerClient } from '@/components/admin/NoticesManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminNoticesPage() {
  const notices = await getNotices();
  return (
    <AdminGate>
      <NoticesManagerClient initialNotices={notices} />
    </AdminGate>
  );
}
