import React from 'react';
import Link from 'next/link';
import { Award, Clock, Mail, MapPin, MessageSquareWarning, Phone } from 'lucide-react';
import { getSiteSettings } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const { settings } = await getSiteSettings();

  return (
    <div className="pb-16">
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <MapPin className="h-3.5 w-3.5" />
            <span>Chamber Secretariat</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Contact Deoghar Chamber of Commerce &amp; Industries
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Visit the Chamber Office or reach our Secretariat for membership inquiries,
            certificates of origin, and official representations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#0F2942]">Registered Office</h2>
              <div className="mt-5 space-y-4 text-sm text-[#475569]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                  <div>
                    <p className="font-semibold text-[#0F2942]">Address</p>
                    <p className="mt-0.5 leading-relaxed">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                  <div>
                    <p className="font-semibold text-[#0F2942]">Telephone / Helpline</p>
                    <p className="mt-0.5">{settings.official_phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                  <div>
                    <p className="font-semibold text-[#0F2942]">Official Email</p>
                    <a
                      href={`mailto:${settings.official_email}`}
                      className="mt-0.5 block text-[#0F2942] hover:text-[#D97706]"
                    >
                      {settings.official_email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                  <div>
                    <p className="font-semibold text-[#0F2942]">Office Hours</p>
                    <p className="mt-0.5">{settings.office_hours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                  <div>
                    <p className="font-semibold text-[#0F2942]">Affiliation</p>
                    <p className="mt-0.5 text-xs">
                      {settings.affiliation_body} (Membership No.:{' '}
                      <strong>{settings.affiliation_no}</strong>)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0F2942] p-6 text-white shadow-xs">
              <h3 className="text-base font-bold">Have a Trade or Regulatory Grievance?</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Use our digital Grievance Portal for faster tracking and a guaranteed Ticket
                Reference ID.
              </p>
              <Link
                href="/grievance"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
              >
                <MessageSquareWarning className="h-4 w-4" />
                <span>Go to Grievance Portal</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-6 py-4">
                <h2 className="text-base font-bold text-[#0F2942]">
                  Location Map — Deoghar, Jharkhand (814112)
                </h2>
                <p className="text-xs text-slate-500">
                  Bum Bum Baba Kutia Road, Deoghar
                </p>
              </div>
              <div className="aspect-[16/10] w-full bg-slate-100">
                <iframe
                  title="Deoghar Chamber of Commerce & Industries Map"
                  src="https://www.google.com/maps?q=Bum+Bum+Baba+Kutia+Road+Deoghar+814112+Jharkhand&output=embed"
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
