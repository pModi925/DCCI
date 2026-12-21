import React from 'react';
import { CardsSkeleton, TableSkeleton } from '@/components/ui/Skeletons';

export default function AdminLoading() {
  return (
    <div className="space-y-6 p-6">
      <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
      <CardsSkeleton count={3} />
      <TableSkeleton rows={5} />
    </div>
  );
}
