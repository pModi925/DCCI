import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { getNotices } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';
import type { Notice, NoticeCategory, NoticeLanguage } from '@/types/database';

export async function GET() {
  const notices = await getNotices();
  return NextResponse.json({ notices });
}

export async function POST(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const description = String(body.description || '').trim();
    const category = String(body.category || 'Notice') as NoticeCategory;
    const language = (body.language === 'hi' ? 'hi' : 'en') as NoticeLanguage;
    const pdf_url = body.pdf_url ? String(body.pdf_url).trim() : null;
    const published_date = String(body.published_date || new Date().toISOString().slice(0, 10));
    const is_pinned = Boolean(body.is_pinned);
    const file_size_bytes = typeof body.file_size_bytes === 'number' ? body.file_size_bytes : null;

    if (!title) {
      return NextResponse.json({ error: 'Notice title is required' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getMockStore();
      const created: Notice = {
        id: `notice-${Date.now()}`,
        title,
        description,
        category,
        language,
        pdf_url,
        file_size_bytes,
        published_date,
        is_pinned,
        created_at: new Date().toISOString(),
      };
      store.notices.unshift(created);
      return NextResponse.json({ notice: created }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('notices')
      .insert({
        title,
        description,
        category,
        language,
        pdf_url,
        published_date,
        is_pinned,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ notice: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create notice' },
      { status: 500 }
    );
  }
}
