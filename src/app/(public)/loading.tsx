import React from 'react';
import { CardsSkeleton } from '@/components/ui/Skeletons';

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-36 w-full animate-pulse rounded-2xl bg-slate-200" />
      <CardsSkeleton count={3} />
    </div>
  );
}
