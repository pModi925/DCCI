'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastProvider';

interface RealtimeRefreshProps {
  channelName: string;
  tables: string[];
  notifyOnGrievanceInsert?: boolean;
}

export function RealtimeRefresh({
  channelName,
  tables,
  notifyOnGrievanceInsert = false,
}: RealtimeRefreshProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tablesKey = tables.join(',');

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const triggerRefresh = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        router.refresh();
      }, 250);
    };

    let channel = supabase.channel(channelName);

    for (const table of tablesKey.split(',').filter(Boolean)) {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        (payload) => {
          if (
            notifyOnGrievanceInsert &&
            table === 'grievances' &&
            payload.eventType === 'INSERT' &&
            payload.new
          ) {
            const ticket = payload.new as { ticket_id?: string; subject?: string };
            showToast({
              variant: 'info',
              title: `New Grievance: ${ticket.ticket_id ?? 'Ticket'}`,
              description: ticket.subject ?? 'A new grievance was submitted.',
            });
          }
          triggerRefresh();
        }
      );
    }

    channel.subscribe();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      supabase.removeChannel(channel);
    };
  }, [channelName, tablesKey, notifyOnGrievanceInsert, router, showToast]);

  return null;
}
