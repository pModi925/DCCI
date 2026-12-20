import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { getGrievances } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';
import type { Grievance } from '@/types/database';

function generateTicketId(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `DCCI-${year}-${suffix}`;
}

export async function GET() {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const grievances = await getGrievances();
  return NextResponse.json({ grievances });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const member_name = String(body.member_name || '').trim();
    const firm_name = String(body.firm_name || '').trim();
    const mobile = String(body.mobile || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const description = String(body.description || '').trim();

    if (!member_name || !mobile || !subject || !description) {
      return NextResponse.json(
        { error: 'Name, mobile number, subject, and grievance description are required.' },
        { status: 400 }
      );
    }

    const ticket_id = generateTicketId();

    if (!isSupabaseConfigured()) {
      const store = getMockStore();
      const created: Grievance = {
        id: `grv-${Date.now()}`,
        ticket_id,
        member_name,
        firm_name,
        mobile,
        email,
        subject,
        description,
        status: 'Pending',
        admin_notes: '',
        created_at: new Date().toISOString(),
      };
      store.grievances.unshift(created);
      return NextResponse.json({ grievance: created, ticket_id }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const { error } = await supabase.from('grievances').insert({
      ticket_id,
      member_name,
      firm_name,
      mobile,
      email,
      subject,
      description,
      status: 'Pending',
      admin_notes: '',
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ticket_id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit grievance' },
      { status: 500 }
    );
  }
}
