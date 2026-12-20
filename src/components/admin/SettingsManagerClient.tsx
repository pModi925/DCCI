'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Settings as SettingsIcon, Users } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import type { LeadershipMember, SiteSettingsMap } from '@/types/database';

export function SettingsManagerClient({
  initialSettings,
  initialLeadership,
}: {
  initialSettings: SiteSettingsMap;
  initialLeadership: LeadershipMember[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [settings, setSettings] = useState<SiteSettingsMap>(initialSettings);
  const [leadership, setLeadership] = useState<LeadershipMember[]>(initialLeadership);
  const [saving, setSaving] = useState(false);

  function updateLeader(index: number, field: keyof LeadershipMember, value: string) {
    setLeadership((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings, leadership }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings');

      setSettings(data.settings);
      setLeadership(data.leadership);
      showToast({
        variant: 'success',
        title: 'Website Settings & Leadership Saved',
        description: 'Public portal copy has been updated live.',
      });
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">
            Website Content &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Edit Hero headline, announcement ticker, contact details, and Office Bearer
            messages without redeploying.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#B45309] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving All Changes...' : 'Save All Changes'}</span>
        </button>
      </div>

      {/* Site Copy & Contacts */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <SettingsIcon className="h-5 w-5 text-[#D97706]" />
          <h2 className="text-lg font-bold text-[#0F2942]">
            Portal Copy, Announcement Bar &amp; Contact Information
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Hero Headline
            </label>
            <input
              type="text"
              value={settings.hero_headline}
              onChange={(e) =>
                setSettings((p) => ({ ...p, hero_headline: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Hero Subheadline
            </label>
            <textarea
              rows={2}
              value={settings.hero_subheadline}
              onChange={(e) =>
                setSettings((p) => ({ ...p, hero_subheadline: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Announcement Ticker Text
            </label>
            <input
              type="text"
              value={settings.announcement_banner}
              onChange={(e) =>
                setSettings((p) => ({ ...p, announcement_banner: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Official Phone Numbers
            </label>
            <input
              type="text"
              value={settings.official_phone}
              onChange={(e) =>
                setSettings((p) => ({ ...p, official_phone: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Official Email Address
            </label>
            <input
              type="email"
              value={settings.official_email}
              onChange={(e) =>
                setSettings((p) => ({ ...p, official_email: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Office Hours
            </label>
            <input
              type="text"
              value={settings.office_hours}
              onChange={(e) =>
                setSettings((p) => ({ ...p, office_hours: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              FJCCI Affiliation Membership No.
            </label>
            <input
              type="text"
              value={settings.affiliation_no}
              onChange={(e) =>
                setSettings((p) => ({ ...p, affiliation_no: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Registered Chamber Address
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings((p) => ({ ...p, address: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Leadership Messages */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Users className="h-5 w-5 text-[#D97706]" />
          <h2 className="text-lg font-bold text-[#0F2942]">
            Leadership Messages (President, General Secretary, Treasurer)
          </h2>
        </div>

        <div className="grid gap-5">
          {leadership.map((leader, idx) => (
            <div
              key={leader.id}
              className="grid gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 md:grid-cols-2"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F2942]">
                  Office Bearer Name
                </label>
                <input
                  type="text"
                  value={leader.name}
                  onChange={(e) => updateLeader(idx, 'name', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F2942]">
                  Designation / Role
                </label>
                <input
                  type="text"
                  value={leader.role}
                  onChange={(e) => updateLeader(idx, 'role', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#0F2942]">
                  Message for Public Website
                </label>
                <textarea
                  rows={3}
                  value={leader.message}
                  onChange={(e) => updateLeader(idx, 'message', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
