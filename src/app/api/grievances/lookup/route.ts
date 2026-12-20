import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';

export async function GET(request: NextRequest) {
  const ticketId = request.nextUrl.searchParams.get('ticketId')?.trim();
  if (!ticketId) {
    return NextResponse.json({ error: 'Please enter a Ticket ID.' }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    const store = getMockStore();
    const match = store.grievances.find(
      (g) => g.ticket_id.toUpperCase() === ticketId.toUpperCase()
    );
    if (!match) {
      return NextResponse.json({ error: 'No ticket found with that reference ID.' }, { status: 404 });
    }
    return NextResponse.json({
      ticket: {
        ticket_id: match.ticket_id,
        member_name: match.member_name,
        firm_name: match.firm_name,
        subject: match.subject,
        status: match.status,
        admin_notes: match.admin_notes,
        created_at: match.created_at,
      },
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
  }

  const { data, error } = await supabase.rpc('lookup_grievance_by_ticket', {
    p_ticket_id: ticketId,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return NextResponse.json({ error: 'No ticket found with that reference ID.' }, { status: 404 });
  }

  return NextResponse.json({ ticket: row });
}
