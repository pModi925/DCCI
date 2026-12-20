'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Phone,
  Search,
  UserPlus,
  Users,
  BadgeCheck,
  Clock,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/ToastProvider';
import type { Member, MemberCategory } from '@/types/database';

const CATEGORIES: Array<'All' | MemberCategory> = [
  'All',
  'Life',
  'General',
  'Corporate',
  'Patron',
  'Affiliated',
];

const MEMBERSHIP_FEES: Record<MemberCategory, { label: string; fee: string; desc: string }> = {
  Life: {
    label: 'Life Member',
    fee: '₹5,100 (One-time) + Admission',
    desc: 'Long-term individual or proprietor membership with full AGM voting privileges.',
  },
  General: {
    label: 'General Member',
    fee: '₹1,100 / Year',
    desc: 'Annual membership for retail shops, traders, professionals, and service firms.',
  },
  Corporate: {
    label: 'Corporate Member',
    fee: '₹3,100 / Year',
    desc: 'For Pvt. Ltd. companies, hotels, hospitals, cold storages, and medium industries.',
  },
  Patron: {
    label: 'Patron Member',
    fee: '₹11,000 (One-time)',
    desc: 'Senior chamber patronship supporting regional industrial development programs.',
  },
  Affiliated: {
    label: 'Affiliated Association',
    fee: '₹2,500 / Year',
    desc: 'Registered trade, market, and commodity associations across Deoghar district.',
  },
};

export function MembershipPortalClient({
  members,
  initialTab = 'directory',
}: {
  members: Member[];
  initialTab?: 'directory' | 'apply';
}) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'directory' | 'apply'>(initialTab);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | MemberCategory>('All');
  const [feeFilter, setFeeFilter] = useState<'all' | 'paid' | 'pending'>('all');

  // Application Form State
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [form, setForm] = useState({
    applicant_name: '',
    firm_name: '',
    mobile: '',
    email: '',
    category: 'General' as MemberCategory,
    gst_or_reg_no: '',
    business_address: '',
    business_nature: '',
  });

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const matchesCat = categoryFilter === 'All' || m.category === categoryFilter;
      if (!matchesCat) return false;
      if (feeFilter === 'paid' && !m.annual_fee_paid) return false;
      if (feeFilter === 'pending' && m.annual_fee_paid) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.firm_name.toLowerCase().includes(q) ||
        m.mobile.toLowerCase().includes(q) ||
        String(m.serial_no).includes(q)
      );
    });
  }, [members, query, categoryFilter, feeFilter]);

  const paidCount = useMemo(() => members.filter((m) => m.annual_fee_paid).length, [members]);
  const pendingCount = members.length - paidCount;

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: members.length };
    for (const cat of CATEGORIES.slice(1)) {
      map[cat] = members.filter((m) => m.category === cat).length;
    }
    return map;
  }, [members]);

  async function handleApplicationSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/membership-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed');
      }
      setSubmittedRef(data.application.application_ref);
      showToast({
        variant: 'success',
        title: 'Membership Application Submitted',
        description: `Reference ID: ${data.application.application_ref}`,
      });
      setForm({
        applicant_name: '',
        firm_name: '',
        mobile: '',
        email: '',
        category: 'General',
        gst_or_reg_no: '',
        business_address: '',
        business_nature: '',
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Could not submit application',
        description: err instanceof Error ? err.message : 'Please check required fields.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Mode Switch Tabs */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'directory'
                ? 'bg-[#0F2942] text-white'
                : 'text-[#475569] hover:text-[#0F2942]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Member Directory ({members.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('apply')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'apply'
                ? 'bg-[#D97706] text-white'
                : 'text-[#475569] hover:text-[#0F2942]'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>Apply for Membership</span>
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Need corrections to your firm listing? Contact{' '}
          <span className="font-semibold text-[#0F2942]">office@deogharchamber.org</span>
        </p>
      </div>

      {activeTab === 'directory' ? (
        <div className="space-y-6">
          {/* Search & Category Pills */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by member name, firm name, serial no., or mobile number..."
                  aria-label="Search member directory"
                  className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#D97706] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#0F2942] text-white'
                          : 'bg-slate-100 text-[#475569] hover:bg-amber-50 hover:text-[#B45309]'
                      }`}
                    >
                      {cat} ({categoryCounts[cat] ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fee Status Filter */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Annual Fee Status:</span>
                {[
                  { key: 'all', label: `All (${members.length})` },
                  { key: 'paid', label: `Paid (${paidCount})` },
                  { key: 'pending', label: `Pending (${pendingCount})` },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFeeFilter(opt.key as 'all' | 'paid' | 'pending')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      feeFilter === opt.key
                        ? opt.key === 'pending'
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#0F2942] text-white'
                        : 'bg-slate-100 text-[#475569] hover:bg-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500">
                Showing {filteredMembers.length} of {members.length} members
              </span>
            </div>
          </div>

          {/* Results Table / Cards */}
          {filteredMembers.length === 0 ? (
            <EmptyState
              title="No matching members found"
              description="Try clearing your search query or switching the membership category filter."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategoryFilter('All');
                    setFeeFilter('all');
                  }}
                  className="rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163757]"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-[#0F2942] text-xs uppercase tracking-wider text-slate-200">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">S.No.</th>
                      <th className="px-5 py-3.5 font-semibold">Member Name</th>
                      <th className="px-5 py-3.5 font-semibold">Firm / Establishment</th>
                      <th className="px-5 py-3.5 font-semibold">Category</th>
                      <th className="px-5 py-3.5 font-semibold">Mobile</th>
                      <th className="px-5 py-3.5 font-semibold">Joined</th>
                      <th className="px-5 py-3.5 font-semibold">Annual Fee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50/80">
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#0F2942]">
                          #{member.serial_no}
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#0F2942]">
                          {member.name}
                        </td>
                        <td className="px-5 py-4 text-[#475569]">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                            {member.firm_name || '—'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#0F2942]">
                            {member.category}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#475569]">
                          {member.mobile || '—'}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          {member.joined_year}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          {member.annual_fee_paid ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              <BadgeCheck className="h-3.5 w-3.5" />
                              Paid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                              <Clock className="h-3.5 w-3.5" />
                              Renewal Due
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filteredMembers.map((member) => (
                  <div key={member.id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#D97706]">
                          S.No. #{member.serial_no} • {member.category}
                        </span>
                        <h3 className="text-sm font-bold text-[#0F2942]">{member.name}</h3>
                      </div>
                      {member.annual_fee_paid ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Paid
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                          Due
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#475569]">{member.firm_name || '—'}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="h-3 w-3 text-[#D97706]" />
                        {member.mobile || '—'}
                      </span>
                      <span>Joined {member.joined_year}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Membership Application Form + Tiers */
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-xl font-bold text-[#0F2942]">
              Membership Categories &amp; Subscription
            </h2>
            <p className="text-sm text-[#475569]">
              Choose the category suited to your commercial establishment or trade
              association in Deoghar district.
            </p>
            <div className="space-y-3">
              {(Object.keys(MEMBERSHIP_FEES) as MemberCategory[]).map((cat) => {
                const info = MEMBERSHIP_FEES[cat];
                return (
                  <div
                    key={cat}
                    className={`rounded-xl border p-4 transition-colors ${
                      form.category === cat
                        ? 'border-[#D97706] bg-amber-50/50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0F2942]">{info.label}</h3>
                      <span className="text-xs font-bold text-[#B45309]">{info.fee}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#475569]">{info.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {submittedRef ? (
                <div className="space-y-4 py-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F2942]">
                    Application Received by DCCI Secretariat
                  </h3>
                  <p className="mx-auto max-w-md text-sm text-[#475569]">
                    Your membership application has been logged for Executive Committee
                    verification. Please retain your reference number below:
                  </p>
                  <div className="mx-auto inline-block rounded-xl border border-amber-300 bg-amber-50 px-6 py-3 font-mono text-lg font-bold text-[#0F2942]">
                    {submittedRef}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="mt-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163757]"
                    >
                      Submit Another Application
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplicationSubmit} className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-[#0F2942]">
                      Online Membership Application
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Complete the form below to apply for DCCI membership.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                        Applicant Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.applicant_name}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, applicant_name: e.target.value }))
                        }
                        placeholder="e.g., Shri Amitabh Keshri"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                        Firm / Business Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.firm_name}
                        onChange={(e) => setForm((p) => ({ ...p, firm_name: e.target.value }))}
                        placeholder="e.g., Baidyanath Agro Traders"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.mobile}
                        onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                        placeholder="10-digit mobile number"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="business@example.com"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                        Membership Category *
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            category: e.target.value as MemberCategory,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                      >
                        {CATEGORIES.slice(1).map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                        GSTIN / Trade License / Udyam No.
                      </label>
                      <input
                        type="text"
                        value={form.gst_or_reg_no}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, gst_or_reg_no: e.target.value }))
                        }
                        placeholder="Optional registration number"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                      Nature of Business / Industry *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.business_nature}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, business_nature: e.target.value }))
                      }
                      placeholder="e.g., Wholesale Hardware, Hospitality, Manufacturing, Retail"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                      Business Address in Deoghar *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={form.business_address}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, business_address: e.target.value }))
                      }
                      placeholder="Shop/Factory address, Market/Road name, PIN code"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>{submitting ? 'Submitting Application...' : 'Submit Membership Application'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
