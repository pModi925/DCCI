import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { getMembers } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';
import type { Member, MemberCategory } from '@/types/database';

const VALID_CATEGORIES: MemberCategory[] = ['Life', 'General', 'Corporate', 'Patron', 'Affiliated'];

function normalizeCategory(raw: unknown): MemberCategory {
  const s = String(raw || '').trim();
  const match = VALID_CATEGORIES.find((c) => c.toLowerCase() === s.toLowerCase());
  return match ?? 'General';
}

export async function GET() {
  const members = await getMembers();
  return NextResponse.json({ members });
}

export async function POST(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Support bulk CSV import array via { members: [...] }
    if (Array.isArray(body.members)) {
      const existing = await getMembers();
      let nextSerial = existing.reduce((max, m) => Math.max(max, m.serial_no), 0) + 1;

      const prepared = body.members
        .filter((row: Record<string, unknown>) => String(row.name || '').trim().length > 0)
        .map((row: Record<string, unknown>) => {
          const parsedSerial = Number(row.serial_no);
          const serial_no = Number.isFinite(parsedSerial) && parsedSerial > 0 ? parsedSerial : nextSerial++;
          return {
            serial_no,
            name: String(row.name || '').trim(),
            firm_name: String(row.firm_name || 'Independent Member').trim(),
            mobile: String(row.mobile || '').trim(),
            category: normalizeCategory(row.category),
            annual_fee_paid:
              typeof row.annual_fee_paid === 'boolean'
                ? row.annual_fee_paid
                : ['true', '1', 'yes', 'paid'].includes(String(row.annual_fee_paid || '').toLowerCase()),
            joined_year: Number(row.joined_year) || new Date().getFullYear(),
          };
        });

      if (prepared.length === 0) {
        return NextResponse.json({ error: 'No valid member rows found' }, { status: 400 });
      }

      if (!isSupabaseConfigured()) {
        const store = getMockStore();
        const created: Member[] = prepared.map((item: Omit<Member, 'id'>, idx: number) => ({
          id: `mem-${Date.now()}-${idx}`,
          ...item,
        }));
        store.members.push(...created);
        return NextResponse.json({ inserted: created.length, members: created }, { status: 201 });
      }

      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
      }

      const { data, error } = await supabase.from('members').insert(prepared).select();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ inserted: data?.length ?? 0, members: data }, { status: 201 });
    }

    // Single member creation
    const name = String(body.name || '').trim();
    const firm_name = String(body.firm_name || '').trim();
    const mobile = String(body.mobile || '').trim();
    if (!name || !firm_name || !mobile) {
      return NextResponse.json(
        { error: 'Member name, firm name, and mobile are required' },
        { status: 400 }
      );
    }

    const existing = await getMembers();
    const defaultSerial = existing.reduce((max, m) => Math.max(max, m.serial_no), 0) + 1;
    const serial_no = Number(body.serial_no) > 0 ? Number(body.serial_no) : defaultSerial;
    const category = normalizeCategory(body.category);
    const annual_fee_paid = Boolean(body.annual_fee_paid);
    const joined_year = Number(body.joined_year) || new Date().getFullYear();

    if (!isSupabaseConfigured()) {
      const store = getMockStore();
      const created: Member = {
        id: `mem-${Date.now()}`,
        serial_no,
        name,
        firm_name,
        mobile,
        category,
        annual_fee_paid,
        joined_year,
      };
      store.members.push(created);
      return NextResponse.json({ member: created }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('members')
      .insert({ serial_no, name, firm_name, mobile, category, annual_fee_paid, joined_year })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ member: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save member' },
      { status: 500 }
    );
  }
}
