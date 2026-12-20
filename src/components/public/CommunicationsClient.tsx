'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  Eye,
  FileText,
  Pin,
  Search,
  X,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Notice, NoticeCategory, NoticeLanguage } from '@/types/database';

const CATEGORIES: Array<'All' | NoticeCategory> = [
  'All',
  'Notice',
  'Memorandum',
  'Letter',
  'Result',
  'Event',
];

const BADGE_CLASSES: Record<NoticeCategory, string> = {
  Notice: 'bg-blue-50 text-blue-800 border-blue-200',
  Memorandum: 'bg-amber-50 text-amber-800 border-amber-200',
  Letter: 'bg-slate-100 text-slate-800 border-slate-200',
  Result: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Event: 'bg-purple-50 text-purple-800 border-purple-200',
};

export function CommunicationsClient({ notices }: { notices: Notice[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | NoticeCategory>('All');
  const [language, setLanguage] = useState<'all' | NoticeLanguage>('all');
  const [previewNotice, setPreviewNotice] = useState<Notice | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      if (category !== 'All' && n.category !== category) return false;
      if (language !== 'all' && n.language !== language) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      );
    });
  }, [notices, search, category, language]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Filter Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices, memorandums, letters, or keywords (English / हिन्दी)..."
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#D97706] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'en', 'hi'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  language === lang
                    ? 'bg-[#D97706] text-white'
                    : 'bg-slate-100 text-[#475569] hover:bg-slate-200'
                }`}
              >
                {lang === 'all' ? 'All Languages' : lang === 'en' ? 'English' : 'हिन्दी'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-slate-100 text-[#475569] hover:bg-amber-50 hover:text-[#B45309]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            title="No communications match your filters"
            description="Adjust the category, language, or search keyword to view published circulars."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setLanguage('all');
                }}
                className="rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white"
              >
                Show All Documents
              </button>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((notice) => (
              <article
                key={notice.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          BADGE_CLASSES[notice.category]
                        }`}
                      >
                        {notice.category}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {notice.language === 'hi' ? 'हिन्दी' : 'English'}
                      </span>
                      {notice.is_pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                          <Pin className="h-3 w-3" />
                          Pinned
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-[#D97706]" />
                      {new Date(notice.published_date).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-[#0F2942]">{notice.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {notice.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  {notice.pdf_url ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setPreviewNotice(notice)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163757]"
                      >
                        <Eye className="h-3.5 w-3.5 text-amber-300" />
                        <span>Preview PDF</span>
                      </button>
                      <a
                        href={notice.pdf_url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:border-[#D97706] hover:text-[#D97706]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download PDF</span>
                      </a>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <FileText className="h-3.5 w-3.5" />
                      Text circular only (No PDF attached)
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Inline PDF Preview Modal */}
      {previewNotice && previewNotice.pdf_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase text-[#D97706]">
                  {previewNotice.category} • {previewNotice.published_date}
                </p>
                <h3 className="truncate text-sm font-bold text-[#0F2942]">
                  {previewNotice.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewNotice.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                >
                  Open in New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewNotice(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Close preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={previewNotice.pdf_url}
              title={previewNotice.title}
              className="h-full w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
