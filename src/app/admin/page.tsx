import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Clock,
  FilePlus2,
  FileText,
  MessageSquareWarning,
  Settings,
  UserPlus,
  Users,
} from 'lucide-react';
import { AdminGate } from '@/components/admin/AdminGate';
import {
  getGalleryItems,
  getGrievances,
  getMembers,
  getNotices,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [members, notices, grievances, gallery] = await Promise.all([
    getMembers(),
    getNotices(),
    getGrievances(),
    getGalleryItems(),
  ]);

  const paidMembers = members.filter((m) => m.annual_fee_paid).length;
  const pendingMembers = members.length - paidMembers;
  const openGrievances = grievances.filter((g) => g.status !== 'Resolved').length;

  const stats = [
    {
      label: 'Total Members',
      value: members.length,
      sub: `${paidMembers} Paid • ${pendingMembers} Pending`,
      icon: Users,
      href: '/admin/members',
      accent: 'bg-[#0F2942] text-amber-300',
    },
    {
      label: 'Fee Paid vs Pending',
      value: `${paidMembers} / ${pendingMembers}`,
      sub: `${members.length > 0 ? Math.round((paidMembers / members.length) * 100) : 0}% compliance`,
      icon: BadgeCheck,
      href: '/admin/members',
      accent: 'bg-emerald-600 text-white',
    },
    {
      label: 'Published Notices',
      value: notices.length,
      sub: `${notices.filter((n) => n.is_pinned).length} pinned to ticker`,
      icon: FileText,
      href: '/admin/notices',
      accent: 'bg-[#D97706] text-white',
    },
    {
      label: 'Open Grievance Tickets',
      value: openGrievances,
      sub: `${grievances.length} total tickets logged`,
      icon: MessageSquareWarning,
      href: '/admin/grievances',
      accent: 'bg-blue-700 text-white',
    },
  ];

  const quickActions = [
    {
      title: 'Publish Notice / PDF',
      desc: 'Upload circulars in English or Hindi',
      href: '/admin/notices',
      icon: FilePlus2,
    },
    {
      title: 'Manage Members & CSV',
      desc: 'Toggle annual fees or bulk import CSV',
      href: '/admin/members',
      icon: UserPlus,
    },
    {
      title: 'Resolve Grievances',
      desc: 'Update ticket status & admin notes',
      href: '/admin/grievances',
      icon: Clock,
    },
    {
      title: 'Upload Gallery Photos',
      desc: 'Add events, delegations & press clips',
      href: '/admin/gallery',
      icon: Camera,
    },
    {
      title: 'Edit Site Copy & Leaders',
      desc: 'Update hero headline, contacts & messages',
      href: '/admin/settings',
      icon: Settings,
    },
  ];

  return (
    <AdminGate>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Live overview of DCCI membership, circulars, grievance desk, and media assets (
            {gallery.length} gallery items).
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#D97706] hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </span>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#0F2942]">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-[#475569]">{stat.sub}</p>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-bold text-[#0F2942]">Quick Committee Actions</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#0F2942] hover:shadow-sm"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F2942]">{action.title}</h3>
                      <p className="mt-0.5 text-xs text-[#475569]">{action.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Grievances & Notices */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942]">Recent Grievance Tickets</h2>
              <Link
                href="/admin/grievances"
                className="text-xs font-semibold text-[#D97706] hover:underline"
              >
                Manage All →
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {grievances.slice(0, 4).map((ticket) => (
                <div key={ticket.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#0F2942]">
                      {ticket.ticket_id}
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F2942]">
                      {ticket.subject}
                    </p>
                    <p className="text-xs text-slate-500">{ticket.member_name}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#0F2942]">
                    {ticket.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942]">
                Latest Notices &amp; Circulars
              </h2>
              <Link
                href="/admin/notices"
                className="text-xs font-semibold text-[#D97706] hover:underline"
              >
                Manage All →
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {notices.slice(0, 4).map((notice) => (
                <div key={notice.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#D97706]">
                      {notice.category} • {notice.language.toUpperCase()}
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F2942]">
                      {notice.title}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {notice.published_date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminGate>
  );
}
