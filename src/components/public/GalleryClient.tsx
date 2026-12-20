'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, Image as ImageIcon, PlayCircle, X } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import type { GalleryCategory, GalleryItem } from '@/types/database';

const CATEGORIES: Array<'All' | GalleryCategory> = [
  'All',
  'Events',
  'Delegations',
  'Press',
  'Video',
];

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState<'All' | GalleryCategory>('All');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (category === 'All') return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Category Pills */}
      <div className="mb-8 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              category === cat
                ? 'bg-[#0F2942] text-white'
                : 'border border-slate-200 bg-white text-[#475569] hover:border-[#D97706] hover:text-[#B45309]'
            }`}
          >
            {cat === 'Press' ? 'Press / E-Paper Clips' : cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No media items in this category"
          description="Select another category filter to browse DCCI events, delegations, and press coverage."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveItem(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveItem(item);
              }}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                {item.media_type === 'video' ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#0F2942] text-white">
                    <PlayCircle className="h-12 w-12 text-[#F59E0B] transition-transform group-hover:scale-110" />
                    <span className="mt-2 text-xs font-medium text-amber-200">
                      Watch Video Highlight
                    </span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.media_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <span className="absolute left-3 top-3 rounded-full bg-[#0F2942]/85 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-xs">
                  {item.category}
                </span>
              </div>
              <div className="p-4">
                <h2 className="line-clamp-2 text-sm font-bold text-[#0F2942]">{item.title}</h2>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-[#D97706]" />
                  {new Date(item.event_date).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091B2D]/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[#D97706]" />
                <h3 className="text-sm font-bold text-[#0F2942]">{activeItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black">
              {activeItem.media_type === 'video' ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={activeItem.media_url}
                    title={activeItem.title}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeItem.media_url}
                  alt={activeItem.title}
                  className="max-h-[75vh] w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
