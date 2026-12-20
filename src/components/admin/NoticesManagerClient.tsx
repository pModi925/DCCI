'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Edit2,
  Eye,
  FileText,
  Pin,
  PinOff,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/ToastProvider';
import type { Notice, NoticeCategory, NoticeLanguage } from '@/types/database';

const CATEGORIES: NoticeCategory[] = ['Notice', 'Memorandum', 'Letter', 'Result', 'Event'];

function formatBytes(bytes?: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function NoticesManagerClient({ initialNotices }: { initialNotices: Notice[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [notices, setNotices] = useState<Notice[]>(initialNotices);

  useEffect(() => {
    setNotices(initialNotices);
  }, [initialNotices]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('Notice');
  const [language, setLanguage] = useState<NoticeLanguage>('en');
  const [publishedDate, setPublishedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [isPinned, setIsPinned] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<number | null>(null);

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);
  const [deleting, setDeleting] = useState(false);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('Notice');
    setLanguage('en');
    setPublishedDate(new Date().toISOString().slice(0, 10));
    setIsPinned(false);
    setPdfUrl(null);
    setUploadedFileName(null);
    setUploadedFileSize(null);
  }

  function startEdit(notice: Notice) {
    setEditingId(notice.id);
    setTitle(notice.title);
    setDescription(notice.description);
    setCategory(notice.category);
    setLanguage(notice.language);
    setPublishedDate(notice.published_date);
    setIsPinned(notice.is_pinned);
    setPdfUrl(notice.pdf_url);
    setUploadedFileName(notice.pdf_url ? 'Attached PDF Document' : null);
    setUploadedFileSize(notice.file_size_bytes ?? null);
    setShowForm(true);
  }

  async function handlePdfUpload(file: File) {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast({
        variant: 'error',
        title: 'Invalid File Type',
        description: 'Please upload a PDF (.pdf) file.',
      });
      return;
    }

    setUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', 'dcci-pdfs');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'PDF upload failed');
      }

      setPdfUrl(data.url);
      setUploadedFileName(data.fileName);
      setUploadedFileSize(data.size);
      showToast({
        variant: 'success',
        title: 'PDF Uploaded to dcci-pdfs',
        description: `${data.fileName} (${formatBytes(data.size)})`,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Upload Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        description,
        category,
        language,
        published_date: publishedDate,
        is_pinned: isPinned,
        pdf_url: pdfUrl,
        file_size_bytes: uploadedFileSize,
      };

      if (editingId) {
        const res = await fetch(`/api/notices/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update notice');
        setNotices((prev) => prev.map((n) => (n.id === editingId ? data.notice : n)));
        showToast({ variant: 'success', title: 'Notice Updated' });
      } else {
        const res = await fetch('/api/notices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create notice');
        setNotices((prev) => [data.notice, ...prev]);
        showToast({
          variant: 'success',
          title: 'Notice Published',
          description: 'Visible immediately on the public website.',
        });
      }

      resetForm();
      setShowForm(false);
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to save notice.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function togglePin(notice: Notice) {
    try {
      const res = await fetch(`/api/notices/${notice.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_pinned: !notice.is_pinned }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update pin status');
      setNotices((prev) => prev.map((n) => (n.id === notice.id ? data.notice : n)));
      showToast({
        variant: 'success',
        title: data.notice.is_pinned ? 'Notice Pinned to Ticker' : 'Notice Unpinned',
      });
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Action Failed',
        description: err instanceof Error ? err.message : 'Error updating notice.',
      });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/notices/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Delete failed');
      }
      setNotices((prev) => prev.filter((n) => n.id !== deleteTarget.id));
      showToast({ variant: 'success', title: 'Notice Deleted' });
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete notice.',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Notices &amp; PDF Manager</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Publish bilingual circulars, memorandums, and election results with drag-and-drop
            PDF attachments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#B45309]"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showForm ? 'Close Form' : 'Publish New Notice'}</span>
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-lg font-bold text-[#0F2942]">
            {editingId ? 'Edit Notice / Circular' : 'Create New Notice / Circular'}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Title (English or हिन्दी) *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter circular headline..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as NoticeLanguage)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                >
                  <option value="en">English (en)</option>
                  <option value="hi">हिन्दी (hi)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                  Published Date
                </label>
                <input
                  type="date"
                  value={publishedDate}
                  onChange={(e) => setPublishedDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
                Summary / Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief details for the public feed..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
              />
            </div>
          </div>

          {/* Drag-and-Drop PDF Uploader */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Attach Official PDF (Bucket: <code className="font-mono">dcci-pdfs</code>)
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const droppedFile = e.dataTransfer.files?.[0];
                if (droppedFile) handlePdfUpload(droppedFile);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                dragActive
                  ? 'border-[#D97706] bg-amber-50'
                  : 'border-slate-300 bg-[#F8FAFC] hover:border-[#D97706]'
              }`}
            >
              <UploadCloud className="h-8 w-8 text-[#D97706]" />
              <p className="mt-2 text-sm font-semibold text-[#0F2942]">
                {uploadingPdf
                  ? 'Uploading PDF...'
                  : 'Drag & drop a PDF file here, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-slate-500">Maximum file size: 15 MB (.pdf)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (selected) handlePdfUpload(selected);
                }}
              />
            </div>

            {pdfUrl && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs">
                <div className="flex items-center gap-2.5 text-emerald-900">
                  <FileText className="h-4 w-4 text-emerald-700" />
                  <span className="font-semibold">{uploadedFileName || 'Uploaded PDF'}</span>
                  {uploadedFileSize && (
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-emerald-800">
                      {formatBytes(uploadedFileSize)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Live Preview</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setPdfUrl(null);
                      setUploadedFileName(null);
                      setUploadedFileSize(null);
                    }}
                    className="font-semibold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#0F2942]">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#D97706] focus:ring-[#D97706]"
              />
              <span>Pin this notice to the homepage announcement ticker</span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingPdf}
                className="rounded-xl bg-[#0F2942] px-5 py-2 text-sm font-semibold text-white hover:bg-[#163757] disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Notice'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Notices List */}
      {notices.length === 0 ? (
        <EmptyState
          title="No notices published yet"
          description="Click Publish New Notice above to upload your first official circular or memorandum."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="divide-y divide-slate-100">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#0F2942]">
                      {notice.category}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-[#B45309]">
                      {notice.language === 'hi' ? 'हिन्दी' : 'EN'}
                    </span>
                    {notice.is_pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </span>
                    )}
                    <span className="text-xs text-slate-500">{notice.published_date}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F2942]">{notice.title}</h3>
                  {notice.description && (
                    <p className="line-clamp-1 text-xs text-[#475569]">{notice.description}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {notice.pdf_url && (
                    <a
                      href={notice.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#D97706]" />
                      <span>PDF</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => togglePin(notice)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-amber-50"
                  >
                    {notice.is_pinned ? (
                      <>
                        <PinOff className="h-3.5 w-3.5 text-slate-500" />
                        <span>Unpin</span>
                      </>
                    ) : (
                      <>
                        <Pin className="h-3.5 w-3.5 text-[#D97706]" />
                        <span>Pin</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(notice)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(notice)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Notice?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title ?? ''}" from the DCCI portal?`}
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
