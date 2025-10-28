
'use client';

import { useState, useMemo, useEffect } from 'react';
import { theses as allTheses } from '@/lib/data';
import type { Thesis, User } from '@/lib/types';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function AllScholarsPage() {
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'default';
      case 'Rejected':
        return 'destructive';
      case 'With Evaluator':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  // Since each thesis has one scholar, we can map over theses to get scholars.
  // In a real app, you might fetch a dedicated /scholars collection.
  const scholars = useMemo(() => {
    return allTheses.map(thesis => ({
        id: thesis.scholar.name, // A more robust unique id should be used.
        ...thesis
    }));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">All Scholars</h1>
        <p className="text-muted-foreground">
          A directory of all research scholars in the university system.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scholars Directory</CardTitle>
          <CardDescription>
            Click on a scholar's name to view their detailed profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scholar</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Guide</TableHead>
                <TableHead>Thesis Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scholars.map(scholarThesis => (
                <TableRow key={scholarThesis.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={scholarThesis.scholar.avatarUrl} alt={scholarThesis.scholar.name} />
                        <AvatarFallback>{scholarThesis.scholar.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <Link href={`/dashboard/guide/scholar/${scholarThesis.id}`} className="font-medium hover:underline">
                        {scholarThesis.scholar.name}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>{scholarThesis.department}</TableCell>
                  <TableCell>{scholarThesis.guide.name}</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(scholarThesis.status)}>{scholarThesis.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
               {scholars.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No scholars found.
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
