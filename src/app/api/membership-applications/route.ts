import { NextRequest, NextResponse } from 'next/server';
import { getMockStore } from '@/lib/mock-store';
import type { MemberCategory, MembershipApplicationRecord } from '@/types/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const applicant_name = String(body.applicant_name || '').trim();
    const firm_name = String(body.firm_name || '').trim();
    const mobile = String(body.mobile || '').trim();
    const email = String(body.email || '').trim();
    const category = String(body.category || 'General') as MemberCategory;
    const gst_or_reg_no = String(body.gst_or_reg_no || '').trim();
    const business_address = String(body.business_address || '').trim();
    const business_nature = String(body.business_nature || '').trim();

    if (!applicant_name || !firm_name || !mobile || !business_address) {
      return NextResponse.json(
        { error: 'Applicant name, firm name, mobile, and business address are required.' },
        { status: 400 }
      );
    }

    const ref = `DCCI-APP-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const record: MembershipApplicationRecord = {
      id: `app-${Date.now()}`,
      application_ref: ref,
      applicant_name,
      firm_name,
      mobile,
      email,
      category,
      gst_or_reg_no,
      business_address,
      business_nature,
      status: 'Submitted',
      created_at: new Date().toISOString(),
    };

    const store = getMockStore();
    store.applications.unshift(record);

    return NextResponse.json({ application: record }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit application' },
      { status: 500 }
    );
  }
}
