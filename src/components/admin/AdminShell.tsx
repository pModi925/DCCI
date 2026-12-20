'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Camera,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { DcciLogo } from '@/components/ui/DcciLogo';
import { useToast } from '@/components/ui/ToastProvider';
import { RealtimeRefresh } from '@/components/supabase/RealtimeRefresh';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/notices', label: 'Notices & PDFs', icon: FileText },
  { href: '/admin/members', label: 'Members & Fees', icon: Users },
  { href: '/admin/grievances', label: 'Grievance Desk', icon: MessageSquareWarning },
  { href: '/admin/gallery', label: 'Gallery Manager', icon: Camera },
  { href: '/admin/settings', label: 'Site Copy & Settings', icon: Settings },
];

export function AdminShell({
  userEmail,
  isMockMode,
  children,
}: {
  userEmail: string;
  isMockMode: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/demo', { method: 'DELETE' });
      showToast({
        variant: 'info',
        title: 'Signed out',
      });
      router.push('/admin/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <RealtimeRefresh
        channelName="dcci-admin-live"
        tables={['grievances', 'notices', 'members', 'gallery_items', 'site_settings', 'leadership']}
        notifyOnGrievanceInsert
      />
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#091B2D]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-[#0F2942] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <DcciLogo variant="dark" className="h-10 w-10 shrink-0" />
            <div>
              <p className="text-sm font-bold leading-tight text-white">DCCI Admin CMS</p>
              <p className="text-[11px] text-amber-300">Secretariat Desk</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Public Website</span>
          </Link>
          <div className="rounded-xl bg-[#091B2D] p-3 text-xs">
            <p className="truncate font-medium text-slate-200">{userEmail}</p>
            <p className="mt-0.5 text-[11px] text-amber-300">
              {isMockMode ? 'Fallback Data Mode' : 'Supabase Live Mode'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25 disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#0F2942] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
                Deoghar Chamber of Commerce &amp; Industries
              </p>
              <p className="text-sm font-bold text-[#0F2942]">
                Committee Operations &amp; Content Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isMockMode && (
              <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-[#B45309] sm:inline-block">
                Mock Fallback Mode
              </span>
            )}
            <Link
              href="/"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
            >
              Public Portal →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
