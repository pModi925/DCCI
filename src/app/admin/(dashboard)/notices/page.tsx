import React from 'react';
import { getNotices } from '@/lib/data-service';
import { NoticesManagerClient } from '@/components/admin/NoticesManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminNoticesPage() {
  const notices = await getNotices();
  return <NoticesManagerClient initialNotices={notices} />;
}
