import React from 'react';
import { MessageSquareWarning } from 'lucide-react';
import { GrievancePortalClient } from '@/components/public/GrievancePortalClient';

export const dynamic = 'force-dynamic';

export default function GrievancePage() {
  return (
    <div>
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <MessageSquareWarning className="h-3.5 w-3.5" />
            <span>Member Support &amp; Redressal</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Grievance Redressal Portal
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Report trade, infrastructure, municipal, or taxation issues directly to the DCCI
            Secretariat and track progress with your unique Ticket Reference ID.
          </p>
        </div>
      </section>

      <GrievancePortalClient />
    </div>
  );
}
