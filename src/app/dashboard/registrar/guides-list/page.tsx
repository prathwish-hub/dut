
'use client';

import { useState, useMemo } from 'react';
import { users as allUsers, theses } from '@/lib/data';
import type { User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';

export default function GuidesDirectoryPage() {
  // In a real app, this would come from a Firestore query
  const guides = allUsers.filter(u => u.role === 'Guide');
  const [verifiedGuides, setVerifiedGuides] = useState(guides.slice(0, 1)); // Mock one verified guide

  const stats = useMemo(() => {
    const totalGuides = guides.length;
    const totalVerified = verifiedGuides.length;
    const pendingVerification = totalGuides - totalVerified;
    const totalScholars = theses.reduce((acc, thesis) => {
        if(guides.find(g => g.id === thesis.guide.id)) {
            return acc + 1;
        }
        return acc;
    }, 0);
    return { totalGuides, totalVerified, pendingVerification, totalScholars };
  }, [guides, verifiedGuides]);

  const getGuideScholarCount = (guideId: string) => {
      return theses.filter(t => t.guide.id === guideId).length;
  }
  
  const isVerified = (guideId: string) => {
      return !!verifiedGuides.find(g => g.id === guideId);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <GraduationCap /> Guides Directory
        </h1>
        <p className="text-muted-foreground">
          View and manage all registered PhD guides and track supervision details.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <CardTitle className="text-sm font-medium">Verified Guides</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVerified}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingVerification}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Scholars Supervised</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalScholars}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Guides</CardTitle>
          <CardDescription>A list of all guides registered in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guide Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Scholars</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {guides.map((guide) => (
                <TableRow key={guide.id}>
                  <TableCell className="font-medium">{guide.name}</TableCell>
                  <TableCell>{guide.email?.split('@')[0] ?? 'N/A'}</TableCell>
                  <TableCell>{getGuideScholarCount(guide.id)}</TableCell>
                  <TableCell>
                    {isVerified(guide.id) ? (
                      <Badge variant="default">Verified</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/registrar/guides-list/${guide.id}`}>View</Link>
                      </Button>
                      {!isVerified(guide.id) && (
                        <Button size="sm" onClick={() => setVerifiedGuides(prev => [...prev, guide])}>
                          Approve
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
