
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Users,
  BookOpen,
  Award,
  Clock,
  Filter,
  Calendar,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DepartmentThesisChart } from '@/components/dashboard/vc/department-thesis-chart';
import { SubmissionTrendChart } from '@/components/dashboard/vc/submission-trend-chart';
import { StatusDistributionChart } from '@/components/dashboard/vc/status-distribution-chart';
import { theses as allTheses, users } from '@/lib/data';
import { useMemo } from 'react';

function VcAnalyticsDashboard() {
    const stats = useMemo(() => {
        const totalScholars = users.filter(u => u.role === 'Scholar').length;
        const totalGuides = users.filter(u => u.role === 'Guide').length;
        const activeTheses = allTheses.filter(t => t.status !== 'Awarded').length;
        const awardedTheses = allTheses.filter(t => t.status === 'Awarded' || t.status === 'Approved').length;
        return { totalScholars, totalGuides, activeTheses, awardedTheses };
    }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">VC Analytics & Insights</h1>
        <p className="text-muted-foreground">
          Real-time overview of the university's research ecosystem.
        </p>
      </div>

       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Filter /> Filter & Search</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Input placeholder="Search by Scholar, Guide, or Thesis..." />
            <Select>
                <SelectTrigger><SelectValue placeholder="Filter by Department" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="cs">Computer Science</SelectItem>
                    <SelectItem value="phy">Physics</SelectItem>
                </SelectContent>
            </Select>
             <Select>
                <SelectTrigger><SelectValue placeholder="Filter by Status" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="awarded">Awarded</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
            </Select>
            <Button><Search className="mr-2 h-4 w-4" /> Apply Filters</Button>
        </CardContent>
       </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <CardTitle className="text-sm font-medium">Awarded This Year</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.awardedTheses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time to Award</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">285 Days</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Examiner Turnaround</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">21 Days</div>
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
            <Card>
                <CardHeader>
                    <CardTitle>Examiner Workload</CardTitle>
                    <CardDescription>Top examiners by number of assigned theses.</CardDescription>
                </CardHeader>
                <CardContent>
                   <p className="text-muted-foreground text-center py-10">Examiner workload chart will be displayed here.</p>
                </CardContent>
            </Card>
        </div>
         <p className="text-xs text-muted-foreground text-center">
            Analytics last updated: {new Date().toLocaleString()}
        </p>
    </div>
  );
}

export default VcAnalyticsDashboard;
