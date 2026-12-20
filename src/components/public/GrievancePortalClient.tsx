'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileSearch,
  MessageSquareWarning,
  Search,
  Send,
} from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import type { GrievanceStatus } from '@/types/database';

interface LookupTicket {
  ticket_id: string;
  member_name: string;
  firm_name: string;
  subject: string;
  status: GrievanceStatus;
  admin_notes: string;
  created_at: string;
}

const STATUS_BADGE: Record<GrievanceStatus, string> = {
  Pending: 'bg-amber-50 text-[#B45309] border-amber-200',
  'In Review': 'bg-blue-50 text-blue-800 border-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function GrievancePortalClient() {
  const { showToast } = useToast();

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);
  const [form, setForm] = useState({
    member_name: '',
    firm_name: '',
    mobile: '',
    email: '',
    subject: '',
    description: '',
  });

  // Lookup state
  const [lookupInput, setLookupInput] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupResult, setLookupResult] = useState<LookupTicket | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/grievances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit grievance');
      }
      setCreatedTicketId(data.ticket_id);
      setLookupInput(data.ticket_id);
      showToast({
        variant: 'success',
        title: 'Grievance Ticket Registered',
        description: `Reference ID: ${data.ticket_id}`,
      });
      setForm({
        member_name: '',
        firm_name: '',
        mobile: '',
        email: '',
        subject: '',
        description: '',
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Submission Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    setLookingUp(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const res = await fetch(
        `/api/grievances/lookup?ticketId=${encodeURIComponent(lookupInput.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Ticket not found');
        return;
      }
      setLookupResult(data.ticket);
    } catch {
      setLookupError('Unable to check ticket status right now.');
    } finally {
      setLookingUp(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Grievance Submission Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            {createdTicketId ? (
              <div className="space-y-4 py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="text-xl font-bold text-[#0F2942]">
                  Grievance Logged Successfully
                </h2>
                <p className="mx-auto max-w-md text-sm text-[#475569]">
                  The DCCI Grievance Desk has received your complaint. Save your Ticket
                  Reference ID to track live resolution status:
                </p>
                <div className="mx-auto inline-block rounded-xl border border-amber-300 bg-amber-50 px-6 py-3 font-mono text-lg font-bold text-[#0F2942]">
                  {createdTicketId}
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setCreatedTicketId(null)}
                    className="rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163757]"
                  >
                    File Another Grievance
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2942] text-amber-300">
                    <MessageSquareWarning className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#0F2942]">
                      Submit a Trade or Civic Grievance
                    </h2>
                    <p className="text-xs text-slate-500">
                      For JBVNL power, Municipal licensing, traffic/loading, GST, or market
                      issues in Deoghar.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                      Member / Trader Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.member_name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, member_name: e.target.value }))
                      }
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                      Firm / Shop Name
                    </label>
                    <input
                      type="text"
                      value={form.firm_name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, firm_name: e.target.value }))
                      }
                      placeholder="Optional firm name"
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
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                    Grievance Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    placeholder="Brief summary of the issue"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                    Detailed Description &amp; Location *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Describe the department, location/market area, and specific relief requested..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B45309] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Generating Ticket ID...' : 'Submit Grievance Ticket'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Ticket Status Lookup */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-[#B45309]">
                <FileSearch className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0F2942]">Track Ticket Status</h2>
                <p className="text-xs text-slate-500">
                  Enter your Ticket Reference ID (e.g., <code className="font-mono">DCCI-2026-1041</code>)
                </p>
              </div>
            </div>

            <form onSubmit={handleLookup} className="mt-5 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="DCCI-2026-XXXX"
                  className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-9 pr-3 font-mono text-sm uppercase text-[#0F2942] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={lookingUp}
                className="rounded-xl bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163757] disabled:opacity-60"
              >
                {lookingUp ? 'Checking...' : 'Check'}
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Sample IDs:</span>
              {['DCCI-2026-1041', 'DCCI-2026-1038', 'DCCI-2026-1045'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setLookupInput(sample)}
                  className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-[#0F2942] hover:bg-amber-100"
                >
                  {sample}
                </button>
              ))}
            </div>

            {lookupError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                {lookupError}
              </div>
            )}

            {lookupResult && (
              <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#0F2942]">
                    {lookupResult.ticket_id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[lookupResult.status]
                    }`}
                  >
                    {lookupResult.status}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F2942]">{lookupResult.subject}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Filed by {lookupResult.member_name}
                    {lookupResult.firm_name ? ` (${lookupResult.firm_name})` : ''}
                  </p>
                </div>
                <div className="border-t border-slate-200 pt-2.5 text-xs">
                  <p className="font-semibold text-[#0F2942]">Secretariat Resolution Notes:</p>
                  <p className="mt-1 text-[#475569]">
                    {lookupResult.admin_notes ||
                      'Your ticket is queued with the Executive Committee for review.'}
                  </p>
                </div>
                <p className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" />
                  Submitted on{' '}
                  {new Date(lookupResult.created_at).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
