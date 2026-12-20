import React from 'react';
import { getLeadership, getSiteSettings } from '@/lib/data-service';
import { SettingsManagerClient } from '@/components/admin/SettingsManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const [{ settings }, leadership] = await Promise.all([
    getSiteSettings(),
    getLeadership(),
  ]);

  return (
    <SettingsManagerClient
      initialSettings={settings}
      initialLeadership={leadership}
    />
  );
}
