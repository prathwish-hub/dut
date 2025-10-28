'use client';

import { useEffect, useState, useMemo } from 'react';
import type { User, Thesis, Activity } from '@/lib/types';
import { users, theses as allTheses, activityLog } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileUp, Clock, BookOpen, Users, CheckCircle, XCircle, Hourglass, BarChart, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { RecentSubmissions } from '@/components/dashboard/recent-submissions';
import { OverviewChart } from '@/components/dashboard/overview-chart';

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [scholarThesis, setScholarThesis] = useState<Thesis | null | undefined>(undefined);
  const [scholarActivity, setScholarActivity] = useState<Activity[]>([]);
  const [guideTheses, setGuideTheses] = useState<Thesis[]>([]);
  const [guideActivity, setGuideActivity] = useState<Activity[]>([]);
  const [evaluatorTheses, setEvaluatorTheses] = useState<Thesis[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser) as User;
      setCurrentUser(user);

      if (user.role === 'Scholar') {
        const thesis = allTheses.find(t => t.scholar.name === user.name);
        setScholarThesis(thesis);
        if (thesis) {
          const activity = activityLog.filter(a => a.user.name === user.name || a.details?.includes(thesis.title));
          setScholarActivity(activity);
        }
      } else if (user.role === 'Guide') {
        const theses = allTheses.filter(t => t.guide.id === user.id);
        setGuideTheses(theses);
        const guideScholarNames = theses.map(t => t.scholar.name);
        const activity = activityLog.filter(a => guideScholarNames.includes(a.user.name));
        setGuideActivity(activity.slice(0, 5));
      } else if (user.role === 'ResearchEvaluator') {
        const theses = allTheses.filter(t => t.assignedEvaluatorId === user.id);
        setEvaluatorTheses(theses);
      }
    }
  }, []);

  const universityStats = useMemo(() => {
    if (!currentUser || (currentUser.role !== 'VC' && currentUser.role !== 'Registrar')) return null;

    const totalScholars = new Set(allTheses.map(t => t.scholar.name)).size;
    const totalTheses = allTheses.length;
    const approvedTheses = allTheses.filter(t => t.status === 'Approved').length;
    const rejectedTheses = allTheses.filter(t => t.status === 'Rejected').length;
    const underReview = allTheses.filter(t => !['Approved', 'Rejected'].includes(t.status)).length;
    const totalGuides = users.filter(u => u.role === 'Guide').length;
    
    return { totalScholars, totalTheses, approvedTheses, rejectedTheses, underReview, totalGuides };
  }, [currentUser]);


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

  if (currentUser.role === 'Guide') {
      const thesesUnderReview = guideTheses.filter(t => ['With Guide', 'With Registrar', 'Evaluation Pending'].includes(t.status)).length;
      const approvedCount = guideTheses.filter(t => t.status === 'Approved').length;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Guide Dashboard</h1>
                <p className="text-muted-foreground">Overview of your scholars and their thesis progress.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
    )
  }

  if (currentUser.role === 'VC' || currentUser.role === 'Registrar') {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{currentUser.role} Dashboard</h1>
          <p className="text-muted-foreground">University-wide thesis submission overview.</p>
        </div>
        {universityStats && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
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
                        <CardTitle className="text-sm font-medium">Total Guides</CardTitle>
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{universityStats.totalGuides}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Approved</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{universityStats.approvedTheses}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Rejected</CardTitle>
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{universityStats.rejectedTheses}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Under Review</CardTitle>
                        <Hourglass className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{universityStats.underReview}</div>
                    </CardContent>
                </Card>
            </div>
        )}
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

  if (currentUser.role === 'ResearchEvaluator') {
    const pendingEvaluations = evaluatorTheses.filter(t => t.status === 'With Evaluator').length;
    const completedEvaluations = evaluatorTheses.filter(t => t.status === 'Evaluation Completed').length;
    const approvedByVC = evaluatorTheses.filter(t => t.status === 'Approved').length;

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Evaluator Overview</h1>
          <p className="text-muted-foreground">Welcome, {currentUser.name}. Here's your evaluation summary.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Theses Assigned</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{evaluatorTheses.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Evaluations</CardTitle>
              <Hourglass className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingEvaluations}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Evaluations</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedEvaluations}</div>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved by VC</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{approvedByVC}</div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Thesis Status Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Status progress graph will be shown here.</p>
            {/* Placeholder for status progress graph */}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback for any other roles or if current user is not set
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="text-muted-foreground">Welcome to the Thesis Tracking System.</p>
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