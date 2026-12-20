import React from 'react';

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-6 py-4">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="h-5 w-20 animate-pulse rounded-full bg-amber-100" />
          <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="mt-1.5 h-4 w-5/6 animate-pulse rounded bg-slate-100" />
          <div className="mt-6 h-9 w-32 animate-pulse rounded-lg bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
