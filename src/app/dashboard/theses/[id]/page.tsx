'use client';

import { theses, activityLog } from '@/lib/data';
import ThesisDetailView from '@/components/dashboard/thesis-detail-view';
import { notFound } from 'next/navigation';

export default function ThesisDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const thesis = theses.find((t) => t.id === id);

  if (!thesis) {
    notFound();
  }

  const thesisActivity = activityLog.filter(a => a.details?.includes(thesis.title) || a.user.name === thesis.scholar.name);


  return <ThesisDetailView thesis={thesis} activity={thesisActivity} />;
}
