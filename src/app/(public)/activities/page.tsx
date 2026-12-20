import React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Eye,
  Handshake,
  Landmark,
  Lightbulb,
  Megaphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getNotices } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

const KEY_INITIATIVES = [
  {
    title: 'GST & Taxation Awareness Clinics',
    description:
      'Regular interactive workshops with Chartered Accountants and Commercial Taxes officials covering GST returns, e-invoicing, ITC reconciliation, and MSME Udyam registration.',
    icon: Lightbulb,
    tag: 'Compliance',
  },
  {
    title: 'Shravani Mela Trade & Logistics Coordination',
    description:
      'Working alongside Deoghar District Administration and Traffic Police to ensure smooth wholesale supply windows, pilgrim hospitality standards, and fair market practices.',
    icon: Handshake,
    tag: 'Civic & Trade',
  },
  {
    title: 'Santhal Pargana Industrial & Air Cargo Advocacy',
    description:
      'Continuous memorandums and delegations to state ministries and FJCCI Ranchi advocating cold storage, industrial park expansion, and Deoghar Airport cargo connectivity.',
    icon: Megaphone,
    tag: 'Advocacy',
  },
  {
    title: 'Electricity & Civic Infrastructure Liaison',
    description:
      'Dedicated coordination with JBVNL and Deoghar Municipal Corporation to address commercial feeder stability, street lighting, and trade license digitization.',
    icon: ShieldCheck,
    tag: 'Infrastructure',
  },
];

export default async function ActivitiesPage() {
  const notices = await getNotices();
  const eventNotices = notices.filter(
    (n) => n.category === 'Event' || n.category === 'Memorandum'
  );

  return (
    <div className="pb-16">
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Chamber Programs &amp; Advocacy</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Chamber Activities &amp; Initiatives
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            From policy delegations in Ranchi to merchant helpdesks in Deoghar, explore how DCCI
            actively supports local commerce throughout the year.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {KEY_INITIATIVES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2942] text-amber-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-[#B45309]">
                    {item.tag}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#0F2942]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.description}</p>
              </div>
            );
          })}
        </div>

        {/* Recent Events & Memorandums */}
        <div className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                Recent Highlights
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#0F2942]">
                Seminars, Workshops &amp; Representations
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-[#D97706]"
            >
              <Landmark className="h-4 w-4" />
              <span>View Event Photos →</span>
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {eventNotices.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-[#0F2942]">
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#D97706]" />
                    {new Date(item.published_date).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#0F2942]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#475569]">{item.description}</p>
                {item.pdf_url && (
                  <a
                    href={item.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Open Official Document</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
