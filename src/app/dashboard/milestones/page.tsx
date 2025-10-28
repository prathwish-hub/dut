
'use client';

import { useState, useMemo, useEffect } from 'react';
import { theses as allTheses } from '@/lib/data';
import type { Thesis, User, ThesisMilestone } from '@/lib/types';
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
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Milestone, PlusCircle } from 'lucide-react';

const milestones: ThesisMilestone[] = ['Proposal', 'Synopsis', 'Final', 'Viva'];

export default function MilestonesPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [theses, setTheses] = useState<Thesis[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);
      if (user.role === 'Guide') {
        const filteredTheses = allTheses.filter(t => t.guide.id === user.id);
        setTheses(filteredTheses);
      } else {
        // For other roles like Registrar/VC, show all theses
        setTheses(allTheses);
      }
    }
  }, []);

  const milestoneData = useMemo(() => {
    return milestones.map(milestone => {
      const milestoneTheses = theses.filter(t => t.milestone === milestone);
      const completed = milestoneTheses.filter(t => ['Approved', 'With VC'].includes(t.status)).length;
      const inProgress = milestoneTheses.length - completed;
      return {
        name: milestone,
        theses: milestoneTheses,
        completed,
        inProgress,
        total: milestoneTheses.length,
      };
    });
  }, [theses]);

   const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'success' as any;
      case 'Rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2"><Milestone /> Research Milestones</h1>
                <p className="text-muted-foreground">
                Monitor progress and approve milestone submissions.
                </p>
            </div>
             <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Milestone
            </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {milestoneData.map(milestone => (
          <Card key={milestone.name}>
            <CardHeader>
              <CardTitle>{milestone.name}</CardTitle>
              <CardDescription>{milestone.total} Theses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <p className="flex justify-between">
                  <span>Completed:</span>
                  <span className="font-semibold">{milestone.completed}</span>
                </p>
                <p className="flex justify-between">
                  <span>In Progress:</span>
                  <span className="font-semibold">{milestone.inProgress}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        {milestoneData.map(milestone => (
          milestone.theses.length > 0 && (
            <Card key={`table-${milestone.name}`}>
              <CardHeader>
                <CardTitle>{milestone.name} Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Scholar</TableHead>
                      <TableHead>Thesis Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted On</TableHead>
                       <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {milestone.theses.map(thesis => (
                      <TableRow key={thesis.id}>
                        <TableCell>
                           <Link href={`/dashboard/guide/scholar/${thesis.id}`} className="font-medium text-blue-800 dark:text-blue-400 hover:underline">
                            {thesis.scholar.name}
                          </Link>
                        </TableCell>
                        <TableCell>{thesis.title}</TableCell>
                        <TableCell>
                          <Badge variant={getBadgeVariant(thesis.status)}>{thesis.status}</Badge>
                        </TableCell>
                        <TableCell>{new Date(thesis.submissionDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                            <Button variant="ghost" size="sm">View Details</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )
        ))}
      </div>
    </div>
  );
}
