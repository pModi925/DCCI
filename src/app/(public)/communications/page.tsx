import React from 'react';
import { FileText } from 'lucide-react';
import { getNotices } from '@/lib/data-service';
import { CommunicationsClient } from '@/components/public/CommunicationsClient';

export const dynamic = 'force-dynamic';

export default async function CommunicationsPage() {
  const notices = await getNotices();

  return (
    <div>
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <FileText className="h-3.5 w-3.5" />
            <span>Digital Archive &amp; Circulars</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Communications, Notices &amp; Memorandums
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Access official DCCI notices, representations submitted to authorities, executive
            letters, election results, and bilingual circulars (English &amp; हिन्दी).
          </p>
        </div>
      </section>

      <CommunicationsClient notices={notices} />
    </div>
  );
}
