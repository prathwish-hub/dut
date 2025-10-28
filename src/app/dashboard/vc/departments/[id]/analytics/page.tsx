
'use client';

import { useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DepartmentAnalyticsPage() {
  const params = useParams();
  const { id } = params;

  // Capitalize the first letter and replace hyphens with spaces for display
  const departmentName = (id as string)
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{departmentName} Analytics</h1>
        <p className="text-muted-foreground">In-depth research and performance metrics for the department.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Analytics Overview</CardTitle>
          <CardDescription>
            This page will display detailed charts and analytics for the {departmentName} department.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Interactive charts for research output, scholar-guide ratios, and other performance indicators will be implemented here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
