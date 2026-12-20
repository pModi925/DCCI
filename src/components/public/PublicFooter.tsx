import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, ExternalLink, ShieldCheck } from 'lucide-react';
import { DcciLogo } from '@/components/ui/DcciLogo';
import type { SiteSettingsMap } from '@/types/database';

const GOVT_LINKS = [
  { label: 'FJCCI Ranchi', url: 'https://fjcci.org/' },
  { label: 'Govt. of Jharkhand', url: 'https://www.jharkhand.gov.in/' },
  { label: 'JSPCB (Pollution Control)', url: 'https://jspcb.nic.in/' },
  { label: 'Commercial Taxes Jharkhand', url: 'https://jharkhandcomtax.gov.in/' },
  { label: 'JBVNL (Electricity)', url: 'https://www.jbvnl.co.in/' },
  { label: 'GST Council Portal', url: 'https://www.gst.gov.in/' },
];

export function PublicFooter({ settings }: { settings: SiteSettingsMap }) {
  return (
    <footer className="border-t border-slate-200 bg-[#0F2942] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <DcciLogo variant="dark" className="h-12 w-12 shrink-0" />
              <div>
                <h2 className="text-base font-bold uppercase tracking-tight text-white">
                  DEOGHAR CHAMBER OF COMMERCE &amp; INDUSTRIES
                </h2>
                <p className="text-xs font-medium text-amber-400">
                  FJCCI Membership No.: {settings.affiliation_no}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Representing traders, MSMEs, industrialists, hospitality providers, and
              entrepreneurs across Deoghar and Santhal Pargana through policy advocacy and
              institutional support.
            </p>
            <p className="text-xs text-amber-300/90">
              देवघर चैम्बर ऑफ कॉमर्स एंड इंडस्ट्रीज — व्यापार एवं उद्योग का सशक्त स्वर।
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">
              Chamber Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-white">
                  About DCCI &amp; Constitution
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-white">
                  Member Directory
                </Link>
              </li>
              <li>
                <Link href="/membership?tab=apply" className="hover:text-white">
                  Become a Member
                </Link>
              </li>
              <li>
                <Link href="/communications" className="hover:text-white">
                  Notices, Circulars &amp; PDFs
                </Link>
              </li>
              <li>
                <Link href="/activities" className="hover:text-white">
                  Chamber Activities &amp; Conclaves
                </Link>
              </li>
              <li>
                <Link href="/grievance" className="hover:text-white">
                  Grievance Redressal Desk
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white">
                  Photo &amp; Press Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Government & Regulatory Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">
              Government Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {GOVT_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-amber-400/80" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">
              Chamber Secretariat
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <span>{settings.official_phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <a href={`mailto:${settings.official_email}`} className="hover:text-white">
                  {settings.official_email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <span>{settings.office_hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} DEOGHAR CHAMBER OF COMMERCE &amp; INDUSTRIES (DCCI).
            All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>{settings.affiliation_body}</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin CMS</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
