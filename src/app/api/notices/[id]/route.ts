import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    if (!isSupabaseConfigured()) {
      const store = getMockStore();
      const idx = store.notices.findIndex((n) => n.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: 'Notice not found' }, { status: 404 });
      }
      store.notices[idx] = {
        ...store.notices[idx],
        ...body,
        id,
      };
      return NextResponse.json({ notice: store.notices[idx] });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const updateFields: Record<string, unknown> = {};
    for (const key of ['title', 'description', 'category', 'language', 'pdf_url', 'published_date', 'is_pinned']) {
      if (key in body) updateFields[key] = body[key];
    }

    const { data, error } = await supabase
      .from('notices')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ notice: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update notice' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;

  if (!isSupabaseConfigured()) {
    const store = getMockStore();
    store.notices = store.notices.filter((n) => n.id !== id);
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
  }

  const { error } = await supabase.from('notices').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
