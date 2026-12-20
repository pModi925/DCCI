'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Phone,
  Mail,
  ShieldCheck,
  Menu,
  X,
  Award,
  UserPlus,
} from 'lucide-react';
import { DcciLogo } from '@/components/ui/DcciLogo';
import type { SiteSettingsMap } from '@/types/database';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/membership', label: 'Membership' },
  { href: '/communications', label: 'Communications' },
  { href: '/activities', label: 'Activities' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/grievance', label: 'Grievance' },
  { href: '/contact', label: 'Contact Us' },
];

export function PublicHeader({
  settings,
  isMockMode,
}: {
  settings: SiteSettingsMap;
  isMockMode: boolean;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full shadow-xs">
      {/* Top Institutional Bar */}
      <div className="bg-[#091B2D] text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
              <Award className="h-3.5 w-3.5 text-[#D97706]" />
              {settings.affiliation_body} (Membership No.:{' '}
              <strong className="text-white">{settings.affiliation_no}</strong>)
            </span>
            {isMockMode && (
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                Preview Data Mode
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={`tel:${settings.official_phone.split('/')[0].trim()}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-amber-300"
            >
              <Phone className="h-3.5 w-3.5 text-[#D97706]" />
              <span className="hidden sm:inline">{settings.official_phone}</span>
              <span className="sm:hidden">Call Office</span>
            </a>
            <a
              href={`mailto:${settings.official_email}`}
              className="hidden items-center gap-1.5 transition-colors hover:text-amber-300 md:inline-flex"
            >
              <Mail className="h-3.5 w-3.5 text-[#D97706]" />
              <span>{settings.official_email}</span>
            </a>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-[#0F2942] px-2.5 py-0.5 font-medium text-amber-200 transition-colors hover:bg-[#D97706] hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 focus:outline-none"
            onClick={() => setMobileOpen(false)}
          >
            <DcciLogo className="h-11 w-11 shrink-0 sm:h-12 sm:w-12" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-[#0F2942] sm:text-base">
                Deoghar Chamber of Commerce &amp; Industries
              </p>
              <p className="truncate text-[11px] font-medium text-[#D97706] sm:text-xs">
                देवघर चैम्बर ऑफ कॉमर्स एंड इंडस्ट्रीज • Est. Serving Santhal Pargana
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary Navigation">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0F2942] text-white'
                      : 'text-[#0F2942] hover:bg-slate-100 hover:text-[#D97706]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/membership?tab=apply"
              className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#D97706] px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B45309]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Apply</span>
            </Link>
          </nav>

          {/* Compact Nav for lg screens or mobile toggle */}
          <div className="flex items-center gap-2 xl:hidden">
            <Link
              href="/membership?tab=apply"
              className="hidden items-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B45309] sm:inline-flex"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Apply</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-[#0F2942] hover:bg-slate-100"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-slate-200 bg-white px-4 py-3 xl:hidden"
          >
            <div className="grid gap-1 sm:grid-cols-2">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#0F2942] text-white'
                        : 'text-[#0F2942] hover:bg-slate-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/membership?tab=apply"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white sm:col-span-2"
              >
                <UserPlus className="h-4 w-4" />
                <span>Apply for DCCI Membership</span>
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
