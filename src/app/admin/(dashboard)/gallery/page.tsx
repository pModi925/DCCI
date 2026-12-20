import React from 'react';
import { getGalleryItems } from '@/lib/data-service';
import { GalleryManagerClient } from '@/components/admin/GalleryManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const items = await getGalleryItems();
  return <GalleryManagerClient initialItems={items} />;
}
