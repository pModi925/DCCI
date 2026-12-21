import React from 'react';
import { AdminGate } from '@/components/admin/AdminGate';
import { getLeadership, getSiteSettings } from '@/lib/data-service';
import { SettingsManagerClient } from '@/components/admin/SettingsManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const [{ settings }, leadership] = await Promise.all([
    getSiteSettings(),
    getLeadership(),
  ]);

  return (
    <AdminGate>
      <SettingsManagerClient
        initialSettings={settings}
        initialLeadership={leadership}
      />
    </AdminGate>
  );
}
