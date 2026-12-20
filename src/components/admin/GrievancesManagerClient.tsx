'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Mail, Phone, Save, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/ToastProvider';
import type { Grievance, GrievanceStatus } from '@/types/database';

const STATUS_FILTERS: Array<'All' | GrievanceStatus> = [
  'All',
  'Pending',
  'In Review',
  'Resolved',
];

const STATUS_COLORS: Record<GrievanceStatus, string> = {
  Pending: 'bg-amber-50 text-[#B45309] border-amber-200',
  'In Review': 'bg-blue-50 text-blue-800 border-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function GrievancesManagerClient({
  initialGrievances,
}: {
  initialGrievances: Grievance[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<Grievance[]>(initialGrievances);

  useEffect(() => {
    setTickets(initialGrievances);
    setDrafts((prev) => {
      const next = { ...prev };
      for (const g of initialGrievances) {
        if (!next[g.id]) {
          next[g.id] = { status: g.status, admin_notes: g.admin_notes };
        }
      }
      return next;
    });
  }, [initialGrievances]);
  const [filter, setFilter] = useState<'All' | GrievanceStatus>('All');
  const [drafts, setDrafts] = useState<
    Record<string, { status: GrievanceStatus; admin_notes: string }>
  >(() => {
    const map: Record<string, { status: GrievanceStatus; admin_notes: string }> = {};
    for (const g of initialGrievances) {
      map[g.id] = { status: g.status, admin_notes: g.admin_notes };
    }
    return map;
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Grievance | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'All') return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  async function saveTicket(id: string) {
    const draft = drafts[id];
    if (!draft) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/grievances/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setTickets((prev) => prev.map((t) => (t.id === id ? data.grievance : t)));
      showToast({
        variant: 'success',
        title: 'Ticket Updated',
        description: `Status set to ${draft.status}`,
      });
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to save ticket.',
      });
    } finally {
      setSavingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/grievances/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      setTickets((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      showToast({ variant: 'success', title: 'Grievance Ticket Deleted' });
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete ticket.',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2942]">Grievance Desk</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Review member complaints, transition status from Pending → In Review → Resolved, and
          publish resolution notes.
        </p>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => {
          const count =
            status === 'All'
              ? tickets.length
              : tickets.filter((t) => t.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filter === status
                  ? 'bg-[#0F2942] text-white'
                  : 'border border-slate-200 bg-white text-[#475569] hover:border-[#D97706]'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No grievance tickets in this queue"
          description="Submitted member grievances will appear here for committee review."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((ticket) => {
            const draft = drafts[ticket.id] ?? {
              status: ticket.status,
              admin_notes: ticket.admin_notes,
            };
            return (
              <div
                key={ticket.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F2942]">
                        {ticket.ticket_id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_COLORS[ticket.status]
                        }`}
                      >
                        {ticket.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(ticket.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-[#0F2942]">{ticket.subject}</h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                      <span className="font-semibold text-[#0F2942]">
                        {ticket.member_name}
                        {ticket.firm_name ? ` — ${ticket.firm_name}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-[#D97706]" />
                        {ticket.mobile}
                      </span>
                      {ticket.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-[#D97706]" />
                          {ticket.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(ticket)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {ticket.description}
                </p>

                <div className="mt-4 grid gap-4 rounded-xl bg-[#F8FAFC] p-4 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-3">
                    <label className="mb-1 block text-xs font-semibold text-[#0F2942]">
                      Update Status
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [ticket.id]: {
                            ...draft,
                            status: e.target.value as GrievanceStatus,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="md:col-span-7">
                    <label className="mb-1 block text-xs font-semibold text-[#0F2942]">
                      Admin Resolution Notes (Visible to Ticket Holder)
                    </label>
                    <input
                      type="text"
                      value={draft.admin_notes}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [ticket.id]: { ...draft, admin_notes: e.target.value },
                        }))
                      }
                      placeholder="Enter action taken or department reference..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() => saveTicket(ticket.id)}
                      disabled={savingId === ticket.id}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163757] disabled:opacity-60"
                    >
                      {draft.status === 'Resolved' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Save className="h-4 w-4 text-amber-300" />
                      )}
                      <span>{savingId === ticket.id ? 'Saving...' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Grievance Ticket?"
        description={`Delete ticket ${deleteTarget?.ticket_id ?? ''} permanently?`}
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
