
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
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, Edit } from 'lucide-react';
import Link from 'next/link';

export default function AssignedThesesPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [assignedTheses, setAssignedTheses] = useState<Thesis[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);
      if (user.role === 'ResearchEvaluator') {
        setAssignedTheses(allTheses.filter(t => t.assignedEvaluatorId === user.id));
      }
    }
  }, []);
  
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved':
      case 'Evaluation Completed':
        return 'default';
      case 'Rejected':
        return 'destructive';
      case 'With Evaluator':
        return 'secondary'
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Assigned Theses</h1>
        <p className="text-muted-foreground">
          List of all theses assigned to you for evaluation.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evaluation Queue</CardTitle>
          <CardDescription>
            Theses awaiting your review and evaluation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scholar</TableHead>
                <TableHead>Thesis Title</TableHead>
                <TableHead>Guide</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted On</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignedTheses.map((thesis) => (
                <TableRow key={thesis.id}>
                  <TableCell className="font-medium">{thesis.scholar.name}</TableCell>
                  <TableCell>{thesis.title}</TableCell>
                  <TableCell>{thesis.guide.name}</TableCell>
                  <TableCell>{thesis.department}</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(thesis.status)}>
                      {thesis.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(thesis.submissionDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={`/dashboard/theses/${thesis.id}`}>
                                <Eye className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Button variant="ghost" size="icon" asChild>
                            <Link href={`/dashboard/research-evaluator/evaluation/${thesis.id}`}>
                                <Edit className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
               {assignedTheses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No theses assigned for evaluation.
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

    