'use client';

import { theses, users, activityLog } from '@/lib/data';
import ThesisDetailView from '@/components/dashboard/thesis-detail-view';
import { notFound } from 'next/navigation';

export default function ThesisDetailPage({ params: { id } }: { params: { id: string } }) {
  const thesis = theses.find((t) => t.id === id);

  if (!thesis) {
    notFound();
  }

  const thesisActivity = activityLog.filter(a => a.details?.includes(thesis.title) || a.user.name === thesis.scholar.name);


  return <ThesisDetailView thesis={thesis} activity={thesisActivity} />;
}
