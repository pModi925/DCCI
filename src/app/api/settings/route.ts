import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { getLeadership, getSiteSettings } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';
import type { LeadershipMember, SiteSettingsMap } from '@/types/database';

export async function GET() {
  const [{ settings, isMockMode }, leadership] = await Promise.all([
    getSiteSettings(),
    getLeadership(),
  ]);
  return NextResponse.json({ settings, leadership, isMockMode });
}

export async function PUT(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const settingsPayload = body.settings as Partial<SiteSettingsMap> | undefined;
    const leadershipPayload = body.leadership as LeadershipMember[] | undefined;

    if (!isSupabaseConfigured()) {
      const store = getMockStore();
      if (settingsPayload) {
        store.settings = { ...store.settings, ...settingsPayload };
      }
      if (Array.isArray(leadershipPayload)) {
        store.leadership = leadershipPayload.map((item, idx) => ({
          ...item,
          display_order: item.display_order || idx + 1,
        }));
      }
      return NextResponse.json({
        settings: store.settings,
        leadership: store.leadership,
      });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    if (settingsPayload) {
      const rows = Object.entries(settingsPayload).map(([key, val]) => ({
        key,
        value: val,
        updated_at: new Date().toISOString(),
      }));
      const { error: settingsError } = await supabase
        .from('site_settings')
        .upsert(rows, { onConflict: 'key' });
      if (settingsError) {
        return NextResponse.json({ error: settingsError.message }, { status: 500 });
      }
    }

    if (Array.isArray(leadershipPayload)) {
      for (const leader of leadershipPayload) {
        if (leader.id && !leader.id.startsWith('lead-')) {
          const { error: leadError } = await supabase
            .from('leadership')
            .update({
              name: leader.name,
              role: leader.role,
              message: leader.message,
              photo_url: leader.photo_url,
              display_order: leader.display_order,
            })
            .eq('id', leader.id);
          if (leadError) {
            return NextResponse.json({ error: leadError.message }, { status: 500 });
          }
        }
      }
    }

    const [updatedSettings, updatedLeadership] = await Promise.all([
      getSiteSettings(),
      getLeadership(),
    ]);

    return NextResponse.json({
      settings: updatedSettings.settings,
      leadership: updatedLeadership,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update settings' },
      { status: 500 }
    );
  }
}
