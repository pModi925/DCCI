import React from 'react';
import { Camera } from 'lucide-react';
import { getGalleryItems } from '@/lib/data-service';
import { GalleryClient } from '@/components/public/GalleryClient';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  const items = await getGalleryItems();

  return (
    <div>
      <section className="bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Camera className="h-3.5 w-3.5" />
            <span>Media Archive</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Photo, Press &amp; Video Gallery
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Glimpses of DCCI trade conclaves, official delegations, newspaper press clips, and
            business seminars in Deoghar and Ranchi.
          </p>
        </div>
      </section>

      <GalleryClient items={items} />
    </div>
  );
}
