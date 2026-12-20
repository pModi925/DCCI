import React from 'react';
import { Users } from 'lucide-react';
import { getMembers } from '@/lib/data-service';
import { MembershipPortalClient } from '@/components/public/MembershipPortalClient';

export const dynamic = 'force-dynamic';

export default async function MembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [members, params] = await Promise.all([getMembers(), searchParams]);
  const initialTab = params.tab === 'apply' ? 'apply' : 'directory';

  return (
    <div>
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Users className="h-3.5 w-3.5" />
            <span>Chamber Directory &amp; Enrollment</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            DCCI Membership Portal
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Search verified Life, General, Corporate, Patron, and Affiliated Association
            members of Deoghar Chamber of Commerce &amp; Industries, or submit a new
            membership application online.
          </p>
        </div>
      </section>

      <MembershipPortalClient members={members} initialTab={initialTab} />
    </div>
  );
}
