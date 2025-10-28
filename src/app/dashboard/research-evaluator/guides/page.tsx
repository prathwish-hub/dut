'use client';

import { users as allUsers, theses } from '@/lib/data';
import type { User } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

export default function EvaluatorGuidesPage() {
  const guides = allUsers.filter(u => u.role === 'Guide');

  const getGuideStats = (guideId: string) => {
    const guideTheses = theses.filter(t => t.guide.id === guideId);
    const thesesForEvaluation = guideTheses.filter(t => t.assignedEvaluatorId); // Assuming assignedEvaluatorId means sent for evaluation
    return {
      totalScholars: guideTheses.length,
      thesesForEvaluation: thesesForEvaluation.length,
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Guides</h1>
        <p className="text-muted-foreground">
          List of all active research guides in the system.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Guides Overview</CardTitle>
          <CardDescription>
            Information about guides whose scholars' theses are under evaluation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guide Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Total Scholars</TableHead>
                <TableHead>Theses Sent for Evaluation</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {guides.map((guide) => {
                const stats = getGuideStats(guide.id);
                return (
                    <TableRow key={guide.id}>
                    <TableCell>
                        <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={guide.avatarUrl} alt={guide.name} />
                                <AvatarFallback>{guide.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{guide.name}</span>
                        </div>
                    </TableCell>
                    <TableCell>{guide.email?.split('@')[1].split('.')[0] || 'N/A'}</TableCell>
                    <TableCell>{stats.totalScholars}</TableCell>
                    <TableCell>{stats.thesesForEvaluation}</TableCell>
                    <TableCell>{guide.email}</TableCell>
                    <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={`/dashboard/my-scholars`}>View Profile</Link>
                        </Button>
                    </TableCell>
                    </TableRow>
                );
              })}
              {guides.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No guides found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}