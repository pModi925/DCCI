import React from 'react';
import { AdminGate } from '@/components/admin/AdminGate';
import { getMembers } from '@/lib/data-service';
import { MembersManagerClient } from '@/components/admin/MembersManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminMembersPage() {
  const members = await getMembers();
  return (
    <AdminGate>
      <MembersManagerClient initialMembers={members} />
    </AdminGate>
  );
}
