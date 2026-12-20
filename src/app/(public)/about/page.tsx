import React from 'react';
import Link from 'next/link';
import { Award, Building2, CheckCircle2, Compass, Landmark, Target, Users } from 'lucide-react';
import { getLeadership, getSiteSettings } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

const OBJECTIVES = [
  'Promote and safeguard the commercial, industrial, and trade interests of Deoghar and the Santhal Pargana division.',
  'Maintain active institutional affiliation and policy coordination with FJCCI, Ranchi (Membership No.: DAF-99).',
  'Engage constructively with District Administration, Deoghar Municipal Corporation, JBVNL, Commercial Taxes, and Railway/Airport authorities.',
  'Organize bilingual seminars, GST clinics, MSME credit camps, and trade conclaves for continuous member capacity building.',
  'Provide a transparent Grievance Redressal Desk to resolve civic, infrastructural, and regulatory hurdles faced by businesses.',
  'Foster ethical trade practices, consumer trust, and civic responsibility during peak pilgrimage and commercial seasons.',
];

export default async function AboutPage() {
  const [{ settings }, leadership] = await Promise.all([
    getSiteSettings(),
    getLeadership(),
  ]);

  return (
    <div className="pb-16">
      {/* Page Banner */}
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Landmark className="h-3.5 w-3.5" />
            <span>{settings.affiliation_body}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            About Deoghar Chamber of Commerce &amp; Industries
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            देवघर चैम्बर ऑफ कॉमर्स एंड इंडस्ट्रीज (DCCI) — Serving merchants, MSMEs,
            industrial units, and service enterprises across Baba Baidyanath Dham with unity,
            integrity, and advocacy.
          </p>
        </div>
      </section>

      {/* Overview & Affiliation */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <h2 className="text-2xl font-bold text-[#0F2942]">
              Institutional Heritage &amp; Regional Mandate
            </h2>
            <p className="text-base leading-relaxed text-[#475569]">
              Deoghar is the spiritual and commercial nerve center of Santhal Pargana. With the
              operationalization of Deoghar Airport, AIIMS Deoghar, expanding highway corridors,
              and millions of annual pilgrims, local commerce has entered a transformative growth
              phase.
            </p>
            <p className="text-base leading-relaxed text-[#475569]">
              As an affiliated district body of the{' '}
              <strong className="text-[#0F2942]">
                Federation of Jharkhand Chamber of Commerce &amp; Industries (FJCCI), Ranchi
              </strong>{' '}
              holding{' '}
              <strong className="text-[#0F2942]">
                Membership No.: {settings.affiliation_no}
              </strong>
              , DCCI represents the collective aspirations of Deoghar&apos;s traders,
              manufacturers, hoteliers, jewelers, pharmaceutical distributors, and transporters.
            </p>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Target className="h-6 w-6 text-[#D97706]" />
                <h3 className="mt-3 text-base font-bold text-[#0F2942]">Mission</h3>
                <p className="mt-1.5 text-sm text-[#475569]">
                  Defend business rights, simplify regulatory compliance, and champion modern
                  urban &amp; industrial infrastructure in Deoghar.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Compass className="h-6 w-6 text-[#0F2942]" />
                <h3 className="mt-3 text-base font-bold text-[#0F2942]">Vision</h3>
                <p className="mt-1.5 text-sm text-[#475569]">
                  Make Deoghar a thriving, transparent, and resilient commercial &amp; tourism
                  economy for Santhal Pargana.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <Award className="h-7 w-7 text-[#D97706]" />
                <div>
                  <h3 className="text-base font-bold text-[#0F2942]">Key Objectives</h3>
                  <p className="text-xs text-slate-500">Charter &amp; Bye-Laws Focus</p>
                </div>
              </div>
              <ul className="mt-4 space-y-3">
                {OBJECTIVES.map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm text-[#475569]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Office Bearers */}
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
              Executive Committee
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#0F2942]">
              Chamber Office Bearers
            </h2>
          </div>
          <Link
            href="/membership"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163757]"
          >
            <Users className="h-4 w-4 text-amber-300" />
            <span>View Full Member Directory</span>
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {leadership.map((leader) => (
            <div
              key={leader.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-4">
                {leader.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={leader.photo_url}
                    alt={leader.name}
                    className="h-16 w-16 rounded-full border-2 border-[#D97706] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-lg font-bold text-amber-300">
                    <Building2 className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-bold uppercase text-[#B45309]">
                    {leader.role}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#0F2942]">{leader.name}</h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#475569]">{leader.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
