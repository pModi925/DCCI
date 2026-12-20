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
      const idx = store.grievances.findIndex((g) => g.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
      }
      store.grievances[idx] = {
        ...store.grievances[idx],
        status: body.status ?? store.grievances[idx].status,
        admin_notes: body.admin_notes ?? store.grievances[idx].admin_notes,
      };
      return NextResponse.json({ grievance: store.grievances[idx] });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const updateFields: Record<string, unknown> = {};
    if ('status' in body) updateFields.status = body.status;
    if ('admin_notes' in body) updateFields.admin_notes = body.admin_notes;

    const { data, error } = await supabase
      .from('grievances')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ grievance: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update ticket' },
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
    store.grievances = store.grievances.filter((g) => g.id !== id);
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
  }

  const { error } = await supabase.from('grievances').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
