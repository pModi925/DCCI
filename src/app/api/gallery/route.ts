import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { getGalleryItems } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';
import type { GalleryCategory, GalleryItem, GalleryMediaType } from '@/types/database';

export async function GET() {
  const items = await getGalleryItems();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const category = String(body.category || 'Events') as GalleryCategory;
    const media_url = String(body.media_url || '').trim();
    const media_type = (body.media_type === 'video' ? 'video' : 'image') as GalleryMediaType;
    const event_date = String(body.event_date || new Date().toISOString().slice(0, 10));

    if (!title || !media_url) {
      return NextResponse.json({ error: 'Title and media URL are required' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getMockStore();
      const created: GalleryItem = {
        id: `gal-${Date.now()}`,
        title,
        category,
        media_url,
        media_type,
        event_date,
      };
      store.gallery.unshift(created);
      return NextResponse.json({ item: created }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('gallery_items')
      .insert({ title, category, media_url, media_type, event_date })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ item: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save gallery item' },
      { status: 500 }
    );
  }
}
