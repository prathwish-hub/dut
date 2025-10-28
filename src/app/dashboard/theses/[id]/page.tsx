
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { theses as allTheses, activityLog, users } from '@/lib/data';
import type { Thesis, User, Activity } from '@/lib/types';
import {
  Card,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import ThesisDetailView from '@/components/dashboard/thesis-detail-view';

export default function ThesisDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [thesis, setThesis] = useState<Thesis | undefined>(undefined);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        const user = JSON.parse(storedUser) as User;
        if (user.role === 'VC') {
            router.replace(`/dashboard/vc/theses/${id}`);
            return;
        }
    }

    if (id) {
      const foundThesis = allTheses.find((t) => t.id === id);
      setThesis(foundThesis);
      if (foundThesis) {
        const thesisActivity = activityLog.filter(a => a.details?.includes(foundThesis.title) || a.user.name === foundThesis.scholar.name);
        setActivity(thesisActivity);
      }
    }
  }, [id, router]);

  if (thesis === undefined) {
    return (
      <div className="p-6 space-y-8">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-6 w-2/3" />
        <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2 space-y-6">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
             <div className="space-y-6">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-64 w-full" />
             </div>
        </div>
      </div>
    );
  }

  if (!thesis) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Thesis Not Found</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thesis Review</h1>
        <p className="text-muted-foreground">
          Review and take action on the submitted thesis.
        </p>
      </div>
      <ThesisDetailView thesis={thesis} activity={activity} />
    </div>
  );
}
