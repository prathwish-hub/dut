'use client';

import { useEffect, useState, useMemo } from 'react';
import type { User, Thesis } from '@/lib/types';
import { users, theses as allTheses } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Users, CheckCircle, Hourglass, GraduationCap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ResearchEvaluatorDashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [evaluatorTheses, setEvaluatorTheses] = useState<Thesis[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser) as User;
      setCurrentUser(user);
      if (user.role === 'ResearchEvaluator') {
        const theses = allTheses.filter(t => t.assignedEvaluatorId === user.id);
        setEvaluatorTheses(theses);
      }
    }
  }, []);

  const stats = useMemo(() => {
    const totalAssigned = evaluatorTheses.length;
    const pendingEvaluation = evaluatorTheses.filter(t => t.status === 'With Evaluator').length;
    const completedEvaluation = evaluatorTheses.filter(t => t.status === 'Evaluation Completed').length;
    const approvedByVC = evaluatorTheses.filter(t => t.status === 'Approved').length;

    const statusCounts = allTheses.reduce((acc, thesis) => {
        const status = thesis.status;
        if (!acc[status]) {
            acc[status] = 0;
        }
        acc[status]++;
        return acc;
    }, {} as Record<string, number>);
    
    const chartData = Object.entries(statusCounts).map(([name, value]) => ({ name, count: value }));

    return { totalAssigned, pendingEvaluation, completedEvaluation, approvedByVC, chartData };
  }, [evaluatorTheses]);

  if (!isClient || !currentUser) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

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
            <div className="text-2xl font-bold">{stats.totalAssigned}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Evaluations</CardTitle>
            <Hourglass className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingEvaluation}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Evaluations</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedEvaluation}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved by VC</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approvedByVC}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thesis Status Progress</CardTitle>
          <CardDescription>Overall status of all theses in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.chartData} layout="vertical">
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={10} width={120} />
              <Tooltip
                contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                }}
              />
              <Legend />
              <Bar dataKey="count" name="Theses" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}