import React from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import {
  ArrowRight,
  Award,
  Bell,
  Building2,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Landmark,
  Megaphone,
  MessageSquareWarning,
  Network,
  Pin,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  getLeadership,
  getMembers,
  getNotices,
  getSiteSettings,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

const CORE_SERVICES = [
  {
    title: 'Policy Advocacy',
    hindi: 'नीतिगत पैरवी',
    description:
      'Representing Deoghar traders and industries before FJCCI, District Administration, Municipal Corporation, and State Ministries on taxation, licensing, and ease of doing business.',
    icon: Scale,
  },
  {
    title: 'Business Networking',
    hindi: 'व्यावसायिक नेटवर्क',
    description:
      'Connecting wholesalers, retailers, hoteliers, MSMEs, and industrialists across Santhal Pargana through conclaves, buyer-seller meets, and trade delegations.',
    icon: Network,
  },
  {
    title: 'Grievance Redressal',
    hindi: 'शिकायत निवारण',
    description:
      'Structured ticket-based mediation for electricity feeder issues, municipal trade licenses, GST hurdles, and traffic/logistics clearances.',
    icon: MessageSquareWarning,
  },
  {
    title: 'Regulatory Updates',
    hindi: 'नियामक एवं कर अद्यतन',
    description:
      'Timely bilingual circulars, GST compliance workshops, labor & MSME registration guidance, and government incentive notifications.',
    icon: FileText,
  },
  {
    title: 'Regional Development',
    hindi: 'क्षेत्रीय विकास',
    description:
      'Championing rail, air cargo, industrial estate, and pilgrimage tourism infrastructure to elevate Deoghar as Eastern India’s premier commercial hub.',
    icon: TrendingUp,
  },
];

const GOVT_QUICK_LINKS = [
  {
    name: 'FJCCI Ranchi',
    subtitle: 'Apex State Chamber (Affil. DAF-99)',
    url: 'https://fjcci.org/',
  },
  {
    name: 'Govt. of Jharkhand',
    subtitle: 'Official State Portal & Policies',
    url: 'https://www.jharkhand.gov.in/',
  },
  {
    name: 'JSPCB',
    subtitle: 'Jharkhand State Pollution Control Board',
    url: 'https://jspcb.nic.in/',
  },
  {
    name: 'Commercial Taxes Jharkhand',
    subtitle: 'State VAT, Professional Tax & E-Services',
    url: 'https://jharkhandcomtax.gov.in/',
  },
  {
    name: 'JBVNL',
    subtitle: 'Jharkhand Bijli Vitran Nigam Ltd.',
    url: 'https://www.jbvnl.co.in/',
  },
  {
    name: 'GST Council',
    subtitle: 'Goods & Services Tax Portal',
    url: 'https://www.gst.gov.in/',
  },
];

const CATEGORY_BADGE_MAP: Record<string, string> = {
  Notice: 'bg-blue-50 text-blue-800 border-blue-200',
  Memorandum: 'bg-amber-50 text-amber-800 border-amber-200',
  Letter: 'bg-slate-100 text-slate-800 border-slate-200',
  Result: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Event: 'bg-purple-50 text-purple-800 border-purple-200',
};

export default async function HomePage() {
  await connection();
  const [{ settings }, leadership, notices, members] = await Promise.all([
    getSiteSettings(),
    getLeadership(),
    getNotices(),
    getMembers(),
  ]);

  const pinnedNotices = notices.filter((n) => n.is_pinned);
  const latestNotices = notices.slice(0, 5);
  const tickerItems = [
    settings.announcement_banner,
    ...pinnedNotices.map((n) => `[${n.category}] ${n.title}`),
  ].filter(Boolean);

  return (
    <div>
      {/* Announcement / Pinned Notice Ticker */}
      <div className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#D97706] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
            <Megaphone className="h-3.5 w-3.5" />
            <span>Updates</span>
          </span>
          <div className="relative flex-1 overflow-hidden">
            <div className="animate-ticker gap-12 text-xs font-medium text-[#0F2942] sm:text-sm">
              {[...tickerItems, ...tickerItems].map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2 pr-8">
                  <Bell className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
          <Link
            href="/communications"
            className="hidden shrink-0 text-xs font-semibold text-[#B45309] hover:underline sm:inline-flex"
          >
            All Notices →
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative flex items-center overflow-hidden bg-gradient-to-br from-[#091B2D] via-[#0F2942] to-[#163757] text-white lg:min-h-[calc(100svh-146px)]">
        {/* Subtle regional geometric backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(#F59E0B 1px, transparent 1px), radial-gradient(#FFFFFF 1px, transparent 1px)',
            backgroundSize: '36px 36px',
            backgroundPosition: '0 0, 18px 18px',
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 px-4 pt-8 pb-12 sm:px-6 sm:pt-10 sm:pb-14 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-amber-200 backdrop-blur-xs">
              <Award className="h-4 w-4 shrink-0 text-[#F59E0B]" />
              <span>
                Affiliated to FJCCI, Ranchi • Membership No.:{' '}
                <strong className="text-white">{settings.affiliation_no}</strong>
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-base font-extrabold uppercase tracking-wide text-amber-300 sm:text-xl">
                DEOGHAR CHAMBER OF COMMERCE &amp; INDUSTRIES{' '}
                <span className="whitespace-nowrap">(DCCI)</span>
              </p>
              <p className="text-xs font-medium text-amber-100/90 sm:text-sm">
                देवघर चैम्बर ऑफ कॉमर्स एंड इंडस्ट्रीज
              </p>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {settings.hero_headline}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {settings.hero_subheadline}
            </p>

            <p className="text-sm font-medium text-amber-300">
              देवघर एवं संथाल परगना के व्यापार, वाणिज्य और उद्योग का विश्वसनीय प्रतिनिधि मंच।
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/membership?tab=apply"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/30 transition-all hover:bg-[#B45309]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Become a Member</span>
              </Link>
              <Link
                href="/membership"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20"
              >
                <Users className="h-4 w-4 text-amber-300" />
                <span>Explore Member Directory</span>
              </Link>
            </div>
          </div>

          {/* Right Institutional Highlight Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Deoghar Secretariat
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-white">
                    Chamber Desk Overview
                  </h2>
                </div>
                <Landmark className="h-8 w-8 text-[#F59E0B]" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-[#091B2D]/70 p-4">
                  <p className="text-xs text-slate-300">Registered Members</p>
                  <p className="mt-1 text-2xl font-bold text-white">{members.length}+</p>
                  <p className="mt-0.5 text-[11px] text-amber-300">Active Businesses</p>
                </div>
                <div className="rounded-xl bg-[#091B2D]/70 p-4">
                  <p className="text-xs text-slate-300">Official Circulars</p>
                  <p className="mt-1 text-2xl font-bold text-white">{notices.length}</p>
                  <p className="mt-0.5 text-[11px] text-amber-300">Bilingual EN / हिन्दी</p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 rounded-xl bg-[#091B2D]/60 p-4 text-xs text-slate-200">
                <p className="font-semibold text-amber-300">Registered Office Address</p>
                <p className="leading-relaxed">{settings.address}</p>
                <p className="text-slate-300">{settings.office_hours}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <Link
                  href="/grievance"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2942] transition-colors hover:bg-amber-50"
                >
                  <MessageSquareWarning className="h-4 w-4 text-[#D97706]" />
                  <span>Submit Grievance</span>
                </Link>
                <Link
                  href="/communications"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/25 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <FileText className="h-4 w-4 text-amber-300" />
                  <span>View Circulars</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About DCCI + Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-[#B45309]">
              <Building2 className="h-3.5 w-3.5" />
              About the Chamber
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
              Strengthening Commerce Across Baba Baidyanath Dham &amp; Santhal Pargana
            </h2>
            <p className="text-base leading-relaxed text-[#475569]">
              Deoghar Chamber of Commerce &amp; Industries (DCCI) serves as the unified
              institutional voice for retail merchants, wholesale distributors, hoteliers,
              healthcare providers, and manufacturing units in Deoghar district. Affiliated to
              FJCCI, Ranchi (Membership No.: {settings.affiliation_no}), we bridge the gap
              between local enterprise and government policy.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-[#D97706]"
              >
                <span>Read Chamber History &amp; Objectives</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2942] text-amber-400">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0F2942]">Our Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                To protect the legitimate interests of trade and industry, resolve civic and
                regulatory bottlenecks swiftly, and equip local enterprises with digital,
                legal, and taxation awareness.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D97706] text-white">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0F2942]">Our Vision</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                To establish Deoghar as a sustainable, investment-friendly commercial and
                hospitality capital of Eastern India through constructive public-private
                collaboration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Notices & Circulars + Leadership Messages */}
      <section className="border-y border-slate-200 bg-white py-12 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Latest Notices Feed */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                    Official Communications
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#0F2942]">
                    Latest Notices &amp; Circulars
                  </h2>
                </div>
                <Link
                  href="/communications"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F2942] hover:text-[#D97706]"
                >
                  <span>Explore Repository</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                {latestNotices.map((notice) => (
                  <article
                    key={notice.id}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            CATEGORY_BADGE_MAP[notice.category] ??
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {notice.category}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                          {notice.language === 'hi' ? 'हिन्दी' : 'English'}
                        </span>
                        {notice.is_pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                            <Pin className="h-3 w-3" />
                            Pinned
                          </span>
                        )}
                      </div>
                      <time className="text-xs font-medium text-slate-500">
                        {new Date(notice.published_date).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </time>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#0F2942]">{notice.title}</h3>
                    {notice.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#475569]">
                        {notice.description}
                      </p>
                    )}

                    {notice.pdf_url && (
                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <a
                          href={notice.pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#163757]"
                        >
                          <Eye className="h-3.5 w-3.5 text-amber-300" />
                          <span>View PDF</span>
                        </a>
                        <a
                          href={notice.pdf_url}
                          download
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#D97706] hover:text-[#D97706]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download PDF</span>
                        </a>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Leadership Messages */}
            <div className="lg:col-span-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                  Executive Desk
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[#0F2942]">
                  Leadership Messages
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                {leadership.map((leader) => (
                  <div
                    key={leader.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center gap-3.5">
                      {leader.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={leader.photo_url}
                          alt={leader.name}
                          className="h-14 w-14 rounded-full border-2 border-[#D97706] object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-base font-bold text-amber-300 ring-2 ring-[#D97706]/40">
                          {leader.name
                            .split(' ')
                            .filter((p) => !['Shri', 'Smt.', 'Dr.'].includes(p))
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join('')}
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-[#D97706]">
                          {leader.role}
                        </p>
                        <h3 className="text-base font-bold text-[#0F2942]">{leader.name}</h3>
                      </div>
                    </div>
                    <blockquote className="mt-3.5 border-l-2 border-[#D97706] pl-3.5 text-sm italic leading-relaxed text-[#475569]">
                      &ldquo;{leader.message}&rdquo;
                    </blockquote>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Business Services Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Member Value &amp; Mandate
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[#0F2942] sm:text-3xl">
            Core Business Services
          </h2>
          <p className="mt-2 text-sm text-[#475569] sm:text-base">
            Structured support designed for every trader, industrialist, and MSME unit in
            Deoghar.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#D97706]/50 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F2942]/5 text-[#0F2942] transition-colors group-hover:bg-[#0F2942] group-hover:text-amber-300">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#0F2942]">{service.title}</h3>
                  <span className="text-xs font-medium text-[#D97706]">{service.hindi}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {service.description}
                </p>
              </div>
            );
          })}

          {/* Highlight Card CTA */}
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#163757] p-6 text-white shadow-md">
            <div>
              <ShieldCheck className="h-10 w-10 text-[#F59E0B]" />
              <h3 className="mt-4 text-lg font-bold">Need Chamber Intervention?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                File a formal commercial or civic grievance and receive an instant Ticket
                Reference ID for live tracking.
              </p>
            </div>
            <Link
              href="/grievance"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
            >
              <span>Open Grievance Portal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Government Quick Links */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                Regulatory &amp; Statutory Portals
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#0F2942] sm:text-2xl">
                Government Quick Links
              </h2>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GOVT_QUICK_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 transition-all hover:border-[#D97706] hover:bg-white hover:shadow-xs"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#0F2942]">{item.name}</h3>
                  <p className="mt-0.5 text-xs text-[#475569]">{item.subtitle}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#D97706]" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
