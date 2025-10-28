
'use client';

import { useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function GuideDetailPage() {
  const params = useParams();
  const { id } = params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Guide Profile</h1>
        <p className="text-muted-foreground">Detailed view of the guide&apos;s profile and activities.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Guide Details</CardTitle>
          <CardDescription>
            This page will display the full profile for guide with ID: {id}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Further details and management options for this guide will be implemented here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
