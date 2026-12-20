'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Edit2,
  ImagePlus,
  PlayCircle,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/ToastProvider';
import type { GalleryCategory, GalleryItem, GalleryMediaType } from '@/types/database';

const CATEGORIES: GalleryCategory[] = ['Events', 'Delegations', 'Press', 'Video'];

export function GalleryManagerClient({ initialItems }: { initialItems: GalleryItem[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<GalleryItem[]>(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Events');
  const [mediaType, setMediaType] = useState<GalleryMediaType>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setCategory('Events');
    setMediaType('image');
    setMediaUrl('');
    setEventDate(new Date().toISOString().slice(0, 10));
    if (fileRef.current) fileRef.current.value = '';
  }

  function startEdit(item: GalleryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setMediaType(item.media_type);
    setMediaUrl(item.media_url);
    setEventDate(item.event_date);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleImageUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', 'dcci-gallery');

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setMediaUrl(data.url);
      setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
      showToast({
        variant: 'success',
        title: 'Media Uploaded to dcci-gallery',
        description: data.fileName,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Upload Failed',
        description: err instanceof Error ? err.message : 'Unable to upload file.',
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        category,
        media_type: mediaType,
        media_url: mediaUrl,
        event_date: eventDate,
      };

      if (editingId) {
        const res = await fetch(`/api/gallery/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update item');
        setItems((prev) => prev.map((it) => (it.id === editingId ? data.item : it)));
        showToast({ variant: 'success', title: 'Gallery Item Updated' });
      } else {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add item');
        setItems((prev) => [data.item, ...prev]);
        showToast({ variant: 'success', title: 'Gallery Item Published' });
      }

      resetForm();
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Could not save media item.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/gallery/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast({ variant: 'success', title: 'Gallery Item Deleted' });
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Unable to delete item.',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2942]">Gallery Manager</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Upload event photos, delegation snapshots, press clips, or video embeds to{' '}
          <code className="font-mono">dcci-gallery</code>.
        </p>
      </div>

      {/* Upload / Add / Edit Form */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-[#D97706]" />
            <h2 className="text-lg font-bold text-[#0F2942]">
              {editingId ? 'Edit Photo / Video Item' : 'Add New Media Item'}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Caption / Event Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., DCCI Delegation with District Collector"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                const val = e.target.value as GalleryCategory;
                setCategory(val);
                if (val === 'Video') setMediaType('video');
              }}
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
              Media Type
            </label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as GalleryMediaType)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            >
              <option value="image">Photo (Image)</option>
              <option value="video">Video</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F2942]">
              Event Date
            </label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-3 text-xs font-semibold text-[#0F2942] hover:border-[#D97706]"
            >
              <UploadCloud className="h-4 w-4 text-[#D97706]" />
              <span>
                {uploading
                  ? 'Uploading...'
                  : editingId
                    ? 'Replace File in dcci-gallery'
                    : 'Upload Photo / MP4 to dcci-gallery'}
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/mp4"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file);
              }}
            />
          </div>

          <div className="md:col-span-6">
            <input
              type="text"
              required
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Or paste image / YouTube embed URL..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2942] focus:border-[#D97706] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                editingId
                  ? 'bg-[#0F2942] hover:bg-[#163757]'
                  : 'bg-[#D97706] hover:bg-[#B45309]'
              }`}
            >
              {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Gallery Grid */}
      {items.length === 0 ? (
        <EmptyState
          title="Gallery is empty"
          description="Upload event photography or press coverage using the form above."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="relative aspect-video bg-slate-100">
                {item.media_type === 'video' ? (
                  <div className="flex h-full w-full items-center justify-center bg-[#0F2942] text-amber-300">
                    <PlayCircle className="h-10 w-10" />
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.media_url}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute left-3 top-3 rounded-full bg-[#0F2942]/85 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                  {item.category}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 text-sm font-bold text-[#0F2942]">
                    {item.title}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-[#D97706]" />
                    {item.event_date}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-lg border border-slate-200 p-2 text-[#0F2942] hover:bg-slate-100"
                    aria-label={`Edit ${item.title}`}
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Gallery Item?"
        description={`Delete "${deleteTarget?.title ?? ''}" from the public gallery?`}
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
