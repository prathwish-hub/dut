'use client';

import { useEffect, useState } from 'react';
import type { User, Thesis, Activity } from '@/lib/types';
import { users, theses as allTheses, activityLog } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileUp, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [scholarThesis, setScholarThesis] = useState<Thesis | null | undefined>(undefined);
  const [scholarActivity, setScholarActivity] = useState<Activity[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);

      if (user.role === 'Scholar') {
        // Find the thesis belonging to the current scholar
        const thesis = allTheses.find(t => t.scholar.name === user.name);
        setScholarThesis(thesis);
        if (thesis) {
          // Filter activity log for this scholar's thesis
          const activity = activityLog.filter(a => a.user.name === user.name || a.details?.includes(thesis.title));
          setScholarActivity(activity);
        }
      }
    }
  }, []);

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'default';
      case 'Rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  if (!currentUser) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (currentUser.role === 'Scholar') {
    return (
      <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome, {currentUser.name}</h1>
            <p className="text-muted-foreground">Here's the current status of your thesis submission.</p>
        </div>
        
        {scholarThesis === undefined && <Skeleton className="h-48 w-full" />}

        {scholarThesis ? (
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-8">
                <Card>
                  <CardHeader>
                    <CardTitle>My Thesis Status</CardTitle>
                    <CardDescription>{scholarThesis.title}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Current Status</span>
                        <Badge variant={getBadgeVariant(scholarThesis.status)}>{scholarThesis.status}</Badge>
                     </div>
                     <Separator />
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Submission Date</span>
                        <span>{new Date(scholarThesis.submissionDate).toLocaleDateString()}</span>
                     </div>
                     <Separator />
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Plagiarism Score</span>
                        <span>{scholarThesis.plagiarismScore}%</span>
                     </div>
                  </CardContent>
                </Card>
              </div>
              <div>
                 <Card>
                    <CardHeader>
                        <CardTitle>Activity Log</CardTitle>
                        <CardDescription>A timeline of your submission process.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ActivityFeed activities={scholarActivity} />
                    </CardContent>
                </Card>
              </div>
            </div>
        ) : (
            scholarThesis === null && (
                <Card className="text-center p-8">
                    <CardHeader>
                        <FileUp className="mx-auto h-12 w-12 text-muted-foreground" />
                        <CardTitle className="mt-4">No Thesis Submitted</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-4">You have not submitted a thesis yet. Get started by clicking the button below.</p>
                        <Button asChild>
                            <Link href="/dashboard/submit">Submit Your Thesis</Link>
                        </Button>
                    </CardContent>
                </Card>
            )
        )}
      </div>
    );
  }

  // Default dashboard for other roles
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <Card>
        <CardHeader>
          <CardTitle>Welcome to the Thesis Tracker Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Select a menu item from the sidebar to view specific content.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
