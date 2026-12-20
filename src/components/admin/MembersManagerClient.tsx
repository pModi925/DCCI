'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BadgeCheck,
  Clock,
  Download,
  Edit2,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/ToastProvider';
import type { Member, MemberCategory } from '@/types/database';

const CATEGORIES: MemberCategory[] = ['Life', 'General', 'Corporate', 'Patron', 'Affiliated'];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseMembersCsv(text: string): Array<Record<string, unknown>> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, '_'));

  const rows: Array<Record<string, unknown>> = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const row: Record<string, unknown> = {};
    headers.forEach((header, idx) => {
      const val = cols[idx] ?? '';
      if (header === 'serial_no' || header === 's_no' || header === 'sno') {
        row.serial_no = Number(val) || undefined;
      } else if (header === 'name' || header === 'member_name') {
        row.name = val;
      } else if (header === 'firm_name' || header === 'firm' || header === 'establishment') {
        row.firm_name = val;
      } else if (header === 'mobile' || header === 'phone') {
        row.mobile = val;
      } else if (header === 'category') {
        row.category = val;
      } else if (header === 'annual_fee_paid' || header === 'fee_paid' || header === 'status') {
        row.annual_fee_paid = val;
      } else if (header === 'joined_year' || header === 'year') {
        row.joined_year = Number(val) || new Date().getFullYear();
      }
    });
    if (row.name) rows.push(row);
  }
  return rows;
}

export function MembersManagerClient({ initialMembers }: { initialMembers: Member[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  const [members, setMembers] = useState<Member[]>(initialMembers);

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);
  const [search, setSearch] = useState('');
  const [feeFilter, setFeeFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [serialNo, setSerialNo] = useState('');
  const [name, setName] = useState('');
  const [firmName, setFirmName] = useState('');
  const [mobile, setMobile] = useState('');
  const [category, setCategory] = useState<MemberCategory>('General');
  const [joinedYear, setJoinedYear] = useState(String(new Date().getFullYear()));
  const [feePaid, setFeePaid] = useState(true);

  const [saving, setSaving] = useState(false);
  const [importingCsv, setImportingCsv] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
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
  }, [members, search, feeFilter]);

  const paidCount = useMemo(() => members.filter((m) => m.annual_fee_paid).length, [members]);
  const pendingCount = members.length - paidCount;

  function resetForm() {
    setEditingId(null);
    setSerialNo('');
    setName('');
    setFirmName('');
    setMobile('');
    setCategory('General');
    setJoinedYear(String(new Date().getFullYear()));
    setFeePaid(true);
  }

  function startEdit(member: Member) {
    setEditingId(member.id);
    setSerialNo(String(member.serial_no));
    setName(member.name);
    setFirmName(member.firm_name);
    setMobile(member.mobile);
    setCategory(member.category);
    setJoinedYear(String(member.joined_year));
    setFeePaid(member.annual_fee_paid);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        serial_no: serialNo ? Number(serialNo) : undefined,
        name,
        firm_name: firmName,
        mobile,
        category,
        joined_year: Number(joinedYear) || new Date().getFullYear(),
        annual_fee_paid: feePaid,
      };

      if (editingId) {
        const res = await fetch(`/api/members/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Update failed');
        setMembers((prev) => prev.map((m) => (m.id === editingId ? data.member : m)));
        showToast({ variant: 'success', title: 'Member Updated' });
      } else {
        const res = await fetch('/api/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Create failed');
        setMembers((prev) => [...prev, data.member]);
        showToast({ variant: 'success', title: 'Member Added to Directory' });
      }

      resetForm();
      setShowForm(false);
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to save member.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function toggleFeeStatus(member: Member) {
    const nextVal = !member.annual_fee_paid;
    try {
      const res = await fetch(`/api/members/${member.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ annual_fee_paid: nextVal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setMembers((prev) => prev.map((m) => (m.id === member.id ? data.member : m)));
      showToast({
        variant: 'success',
        title: nextVal ? 'Marked Annual Fee Paid' : 'Marked Annual Fee Pending',
        description: `${member.name} (#${member.serial_no})`,
      });
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Status Toggle Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  }

  async function handleCsvUpload(file: File) {
    setImportingCsv(true);
    try {
      const text = await file.text();
      const parsedRows = parseMembersCsv(text);
      if (parsedRows.length === 0) {
        throw new Error(
          'No valid member rows found. Ensure CSV headers include: serial_no,name,firm_name,mobile,category,annual_fee_paid,joined_year'
        );
      }

      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: parsedRows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Bulk import failed');

      setMembers((prev) => [...prev, ...(data.members ?? [])]);
      showToast({
        variant: 'success',
        title: `Imported ${data.inserted} Members`,
        description: 'Bulk CSV import completed successfully.',
      });
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'CSV Import Failed',
        description: err instanceof Error ? err.message : 'Check CSV format.',
      });
    } finally {
      setImportingCsv(false);
      if (csvInputRef.current) csvInputRef.current.value = '';
    }
  }

  function downloadSampleCsv() {
    const csvContent = [
      'serial_no,name,firm_name,mobile,category,annual_fee_paid,joined_year',
      '101,Shri Mohan Lal Verma,Verma Agro Mills,9431100991,General,true,2024',
      '102,Smt. Sunita Devi Agarwal,Baba Baidyanath Sweets & Confectionery,9835100882,Life,true,2017',
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dcci-members-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/members/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast({ variant: 'success', title: 'Member Removed' });
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete member.',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">
            Member Directory &amp; Fee Manager
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Add or edit members, toggle annual fee status inline, or bulk-import digitized
            lists via CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-[#D97706]" />
            <span>CSV Template</span>
          </button>

          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            disabled={importingCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F2942] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50 disabled:opacity-60"
          >
            <Upload className="h-4 w-4 text-[#D97706]" />
            <span>{importingCsv ? 'Importing CSV...' : 'CSV Bulk Upload'}</span>
          </button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleCsvUpload(file);
            }}
          />

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{showForm ? 'Close Form' : 'Add Member'}</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Member Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-lg font-bold text-[#0F2942]">
            {editingId ? 'Edit Member Details' : 'Register New Member'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Serial No.
              </label>
              <input
                type="number"
                value={serialNo}
                onChange={(e) => setSerialNo(e.target.value)}
                placeholder="Auto if blank"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Member Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shri / Smt. ..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Firm / Establishment Name *
              </label>
              <input
                type="text"
                required
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                placeholder="Enterprise name"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MemberCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Joined Year
              </label>
              <input
                type="number"
                value={joinedYear}
                onChange={(e) => setJoinedYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#0F2942]">
              <input
                type="checkbox"
                checked={feePaid}
                onChange={(e) => setFeePaid(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              <span>Annual Fee Paid for Current Financial Year</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0F2942] px-5 py-2 text-sm font-semibold text-white hover:bg-[#163757] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Member' : 'Add Member'}
            </button>
          </div>
        </form>
      )}

      {/* Search Bar & Fee Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter members by name, firm, serial no., or mobile..."
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2 pl-10 pr-4 text-sm text-[#0F2942] focus:border-[#D97706] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-slate-500">
            <FileSpreadsheet className="h-4 w-4 text-[#D97706]" />
            <span>Showing {filtered.length} of {members.length} members</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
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
      </div>

      {/* Members Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No members match your filter"
          description="Add a new member, import a CSV file, or clear your search query."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">S.No.</th>
                  <th className="px-4 py-3 font-semibold">Name &amp; Firm</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Mobile</th>
                  <th className="px-4 py-3 font-semibold">Annual Fee (Click to Toggle)</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#0F2942]">
                      #{member.serial_no}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F2942]">{member.name}</p>
                      <p className="text-xs text-slate-500">{member.firm_name || '—'}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#0F2942]">
                        {member.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                      {member.mobile || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleFeeStatus(member)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          member.annual_fee_paid
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-amber-50 text-[#B45309] hover:bg-amber-100'
                        }`}
                      >
                        {member.annual_fee_paid ? (
                          <>
                            <BadgeCheck className="h-3.5 w-3.5" />
                            <span>Paid</span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5" />
                            <span>Pending</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(member)}
                          className="rounded-lg border border-slate-200 p-1.5 text-[#0F2942] hover:bg-slate-100"
                          aria-label={`Edit ${member.name}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(member)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${member.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Member Record?"
        description={`Remove "${deleteTarget?.name ?? ''}" (${deleteTarget?.firm_name ?? ''}) from the Chamber directory?`}
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
