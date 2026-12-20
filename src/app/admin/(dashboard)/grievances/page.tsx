import React from 'react';
import { getGrievances } from '@/lib/data-service';
import { GrievancesManagerClient } from '@/components/admin/GrievancesManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminGrievancesPage() {
  const grievances = await getGrievances();
  return <GrievancesManagerClient initialGrievances={grievances} />;
}
