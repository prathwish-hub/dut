
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { User, Thesis, Activity, ThesisStatus } from '@/lib/types';
import { users, theses as allTheses, activityLog } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileUp, BookOpen, Users, CheckCircle, Hourglass, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { RecentSubmissions } from '@/components/dashboard/recent-submissions';
import { OverviewChart } from '@/components/dashboard/overview-chart';

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser) as User;
      setCurrentUser(user);
      
      // Role-based redirection
      if (user.role === 'VC') {
        router.replace('/dashboard/vc');
      } else if (user.role === 'Scholar') {
        // Scholar stays here, logic is handled below
      } else if (user.role === 'Guide') {
         // Guide stays here
      } else if (user.role === 'Registrar') {
        // Registrar stays here
      }
    } else {
      router.replace('/login');
    }
    setIsLoading(false);
  }, [router]);

  const scholarThesis = allTheses.find(t => t.scholar.name === currentUser?.name);
  const scholarActivity = activityLog.filter(a => a.user.name === currentUser?.name || (scholarThesis && a.details?.includes(scholarThesis.title)));
  
  const guideTheses = allTheses.filter(t => t.guide.id === currentUser?.id);
  const guideScholarNames = guideTheses.map(t => t.scholar.name);
  const guideActivity = activityLog.filter(a => guideScholarNames.includes(a.user.name)).slice(0, 5);
  
  const universityStats = {
    totalTheses: allTheses.length,
    totalScholars: users.filter(u => u.role === 'Scholar').length,
    totalGuides: users.filter(u => u.role === 'Guide').length,
    pendingAssignments: allTheses.filter(t => t.status === 'With Registrar' && !t.internalExaminer).length,
  };

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Awarded':
        return 'success' as any;
      case 'Rejected':
        return 'destructive';
      case 'Under Review':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getScholarStatus = (status: ThesisStatus): { text: string, variant: any } => {
    const finalStatuses: ThesisStatus[] = ['Awarded', 'Rejected'];
    if (finalStatuses.includes(status)) {
      return { text: status, variant: getBadgeVariant(status) };
    }
    if (status === 'Submitted') {
      return { text: 'Submitted', variant: getBadgeVariant(status) };
    }
    return { text: 'Under Review', variant: 'secondary' };
  };

  if (isLoading || !currentUser) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Skeleton className="h-72 w-full" />
          </div>
          <div>
            <Skeleton className="h-72 w-full" />
          </div>
        </div>
      </div>
    );
  }

  // --- Render specific dashboard based on role ---

  if (currentUser.role === 'Scholar') {
    const displayStatus = scholarThesis ? getScholarStatus(scholarThesis.status) : null;
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {currentUser.name}</h1>
          <p className="text-muted-foreground">Here's the current status of your thesis submission.</p>
        </div>
        
        {scholarThesis ? (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>My Thesis Status</CardTitle>
                  <CardDescription>{scholarThesis.title}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {displayStatus && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Current Status</span>
                      <Badge variant={displayStatus.variant}>{displayStatus.text}</Badge>
                    </div>
                  )}
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Submission Date</span>
                    <span>{new Date(scholarThesis.submissionDate).toLocaleDateString()}</span>
                  </div>
                  <Separator />
                   <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Your final awarded certificate will be available here upon approval.</span>
                        <Button size="sm" disabled={scholarThesis.status !== 'Awarded'}>Download Certificate</Button>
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
        )}
      </div>
    );
  }

  if (currentUser.role === 'Guide') {
    const thesesUnderReview = guideTheses.filter(t => ['With Guide', 'With Registrar', 'Evaluation Pending'].includes(t.status)).length;
    const approvedCount = guideTheses.filter(t => t.status === 'Approved' || t.status === 'Awarded').length;

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Guide Dashboard</h1>
          <p className="text-muted-foreground">Overview of your scholars and their thesis progress.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Scholars</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{guideTheses.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Under Review</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{thesesUnderReview}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved Theses</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{approvedCount}</div>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentSubmissions theses={guideTheses} />
          </div>
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Recent activities from your scholars.</CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityFeed activities={guideActivity} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'Registrar') {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{currentUser.role} Dashboard</h1>
          <p className="text-muted-foreground">University-wide thesis submission overview.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Theses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{universityStats.totalTheses}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Scholars</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{universityStats.totalScholars}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Guides</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{universityStats.totalGuides}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Assignments</CardTitle>
              <Hourglass className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{universityStats.pendingAssignments}</div>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <OverviewChart />
          </div>
          <div>
            <RecentSubmissions />
          </div>
        </div>
      </div>
    );
  }

  // Fallback for any other roles or if current user is not set
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="text-muted-foreground">Welcome to the Thesis Tracking System.</p>
    </div>
  );
}
