'use client';

import { theses, users, activityLog } from '@/lib/data';
import ThesisDetailView from '@/components/dashboard/thesis-detail-view';
import { notFound } from 'next/navigation';

export default function ThesisDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const thesis = theses.find((t) => t.id === id);

  if (!thesis) {
    notFound();
  }

  // For demonstration, assuming a single current user.
  // In a real app, this would come from an auth session.
  const currentUser = users[1]; // Let's assume the user is a Guide

  return <ThesisDetailView thesis={thesis} activity={activityLog} currentUser={currentUser} />;
}
