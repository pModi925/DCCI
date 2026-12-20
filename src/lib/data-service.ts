import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getMockStore } from '@/lib/mock-store';
import { DEFAULT_SITE_SETTINGS } from '@/lib/seed-data';
import type {
  GalleryItem,
  Grievance,
  LeadershipMember,
  Member,
  Notice,
  SiteSettingsMap,
} from '@/types/database';

function parseSettingValue(raw: unknown, fallback: string): string {
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object' && 'text' in raw && typeof (raw as { text: unknown }).text === 'string') {
    return (raw as { text: string }).text;
  }
  return fallback;
}

export async function getSiteSettings(): Promise<{ settings: SiteSettingsMap; isMockMode: boolean }> {
  const store = getMockStore();
  if (!isSupabaseConfigured()) {
    return { settings: { ...store.settings }, isMockMode: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { settings: { ...store.settings }, isMockMode: true };

    const { data, error } = await supabase.from('site_settings').select('key, value');
    if (error || !data || data.length === 0) {
      return { settings: { ...store.settings }, isMockMode: false };
    }

    const merged: SiteSettingsMap = { ...DEFAULT_SITE_SETTINGS };
    for (const row of data) {
      const key = row.key as keyof SiteSettingsMap;
      if (key in merged) {
        merged[key] = parseSettingValue(row.value, merged[key] ?? '');
      }
    }
    return { settings: merged, isMockMode: false };
  } catch {
    return { settings: { ...store.settings }, isMockMode: true };
  }
}

export async function getLeadership(): Promise<LeadershipMember[]> {
  const store = getMockStore();
  if (!isSupabaseConfigured()) {
    return [...store.leadership].sort((a, b) => a.display_order - b.display_order);
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [...store.leadership];

    const { data, error } = await supabase
      .from('leadership')
      .select('*')
      .order('display_order', { ascending: true });

    if (error || !data) return [...store.leadership];
    return data as LeadershipMember[];
  } catch {
    return [...store.leadership];
  }
}

export async function getNotices(): Promise<Notice[]> {
  const store = getMockStore();
  if (!isSupabaseConfigured()) {
    return [...store.notices].sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
      return b.published_date.localeCompare(a.published_date);
    });
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [...store.notices];

    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('published_date', { ascending: false });

    if (error || !data) return [...store.notices];
    return data as Notice[];
  } catch {
    return [...store.notices];
  }
}

export async function getMembers(): Promise<Member[]> {
  const store = getMockStore();
  if (!isSupabaseConfigured()) {
    return [...store.members].sort((a, b) => a.serial_no - b.serial_no);
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [...store.members];

    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('serial_no', { ascending: true });

    if (error || !data) return [...store.members];
    return data as Member[];
  } catch {
    return [...store.members];
  }
}

export async function getGrievances(): Promise<Grievance[]> {
  const store = getMockStore();
  if (!isSupabaseConfigured()) {
    return [...store.grievances].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [...store.grievances];

    const { data, error } = await supabase
      .from('grievances')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) return [...store.grievances];
    return data as Grievance[];
  } catch {
    return [...store.grievances];
  }
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const store = getMockStore();
  if (!isSupabaseConfigured()) {
    return [...store.gallery].sort((a, b) => b.event_date.localeCompare(a.event_date));
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [...store.gallery];

    const { data, error } = await supabase
      .from('gallery_items')
      .select('*')
      .order('event_date', { ascending: false });

    if (error || !data) return [...store.gallery];
    return data as GalleryItem[];
  } catch {
    return [...store.gallery];
  }
}
