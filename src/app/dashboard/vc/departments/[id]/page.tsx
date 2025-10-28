
'use client';

import { useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DepartmentDetailPage() {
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
        <h1 className="text-3xl font-bold tracking-tight">{departmentName} Details</h1>
        <p className="text-muted-foreground">Faculty, scholars, and research activity for the department.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Department Profile</CardTitle>
          <CardDescription>
            This page will display a detailed profile for the {departmentName} department.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Further details, including faculty lists, active scholars, and ongoing thesis work, will be implemented here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
