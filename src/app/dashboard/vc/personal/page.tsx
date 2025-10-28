
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function VCPersonalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">VC Personal Profile</h1>
        <p className="text-muted-foreground">
          Manage your profile information as the Vice-Chancellor.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>This page is a placeholder for the VC's personal profile settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Implementation of the VC's personal profile form will go here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
