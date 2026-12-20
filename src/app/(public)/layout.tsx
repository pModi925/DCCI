import React from 'react';
import { getSiteSettings } from '@/lib/data-service';
import { PublicHeader } from '@/components/public/PublicHeader';
import { PublicFooter } from '@/components/public/PublicFooter';
import { RealtimeRefresh } from '@/components/supabase/RealtimeRefresh';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, isMockMode } = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <RealtimeRefresh
        channelName="dcci-public-live"
        tables={['site_settings', 'notices', 'members', 'gallery_items', 'leadership']}
      />
      <PublicHeader settings={settings} isMockMode={isMockMode} />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} />
    </div>
  );
}
