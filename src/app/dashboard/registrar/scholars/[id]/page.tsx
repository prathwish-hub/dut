
'use client';

import { useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function ScholarDetailPage() {
  const params = useParams();
  const { id } = params;

  // In a real app, you would fetch scholar details from Firestore using this ID.
  // For now, it's just a placeholder.

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Scholar Profile</h1>
        <p className="text-muted-foreground">Detailed view of the scholar's profile, admission, and thesis progress.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Scholar Details</CardTitle>
          <CardDescription>
            This page will display the full profile for scholar with ID: {id}.
            All sections from the scholar's personal dashboard (Personal, Admission, Coursework, etc.) will be rendered here for the registrar to view.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Further details and management options for this scholar will be implemented here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
