'use client';

import { theses as allTheses, activityLog } from '@/lib/data';
import ThesisDetailView from '@/components/dashboard/thesis-detail-view';
import { notFound } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Thesis } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function ThesisDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [thesis, setThesis] = useState<Thesis | undefined>(undefined);
  
  useEffect(() => {
    if (id) {
      const foundThesis = allTheses.find((t) => t.id === id);
      if (foundThesis) {
        setThesis(foundThesis);
      } else {
        // Handle case where thesis is not found, maybe redirect or show a message.
        // For now, we can just let it render the notFound() case.
        setThesis(undefined); 
      }
    }
  }, [id]);

  if (!id || thesis === undefined) {
    return (
        <div className="p-6">
            <Skeleton className="h-48 w-full" />
            <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2 space-y-6">
                    <Skeleton className="h-64 w-full" />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-72 w-full" />
                </div>
            </div>
        </div>
    );
  }

  const thesisActivity = activityLog.filter(a => a.details?.includes(thesis.title) || a.user.name === thesis.scholar.name);

  return <ThesisDetailView thesis={thesis} activity={thesisActivity} />;
}
