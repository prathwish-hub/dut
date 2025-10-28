
'use client';

import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { users, theses as allTheses } from '@/lib/data';
import { Users, GraduationCap, BookOpen, Award } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DepartmentThesisChart } from '@/components/dashboard/vc/department-thesis-chart';
import { SubmissionTrendChart } from '@/components/dashboard/vc/submission-trend-chart';
import { StatusDistributionChart } from '@/components/dashboard/vc/status-distribution-chart';
import { RecentSubmissions } from '@/components/dashboard/recent-submissions';
import ClientOnly from '@/components/client-only';

export default function VCDashboardPage() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const stats = useMemo(() => {
        const totalScholars = users.filter(u => u.role === 'Scholar').length;
        const totalGuides = users.filter(u => u.role === 'Guide').length;
        const activeTheses = allTheses.filter(t => t.status !== 'Awarded').length;
        const awardedTheses = allTheses.filter(t => t.status === 'Awarded' || t.status === 'Approved').length;
        return { totalScholars, totalGuides, activeTheses, awardedTheses };
    }, []);

    if (!isClient) {
        return (
             <div className="space-y-8">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                </div>
                 <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-3">
                        <Skeleton className="h-80" />
                    </div>
                    <div className="lg:col-span-2">
                        <Skeleton className="h-80" />
                    </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <Skeleton className="h-96" />
                    <Skeleton className="h-96" />
                </div>
            </div>
        )
    }

    return (
        <ClientOnly>
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">VC Dashboard — University Overview</h1>
                    <p className="text-muted-foreground">Overview of Scholars, Guides, Theses, and Departmental Progress.</p>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Scholars</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalScholars}</div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Guides</CardTitle>
                            <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalGuides}</div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Theses</CardTitle>
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.activeTheses}</div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Awarded Theses</CardTitle>
                            <Award className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.awardedTheses}</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-3">
                        <DepartmentThesisChart />
                    </div>
                    <div className="lg:col-span-2">
                        <StatusDistributionChart />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <SubmissionTrendChart />
                    <RecentSubmissions />
                </div>
                 <p className="text-xs text-muted-foreground text-center">
                    Analytics last updated: {new Date().toLocaleString()}
                </p>
            </div>
        </ClientOnly>
    );
}
