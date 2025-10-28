

'use client';

import type { Thesis, Activity, User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { FileText, User as UserIcon, Calendar, Percent, Download } from 'lucide-react';
import { ActivityFeed } from './activity-feed';
import { AiActionButtons } from './ai-action-buttons';
import { Button } from '../ui/button';
import { useEffect, useState } from 'react';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';

interface ThesisDetailViewProps {
  thesis: Thesis;
  activity: Activity[];
}

export default function ThesisDetailView({ thesis, activity }: ThesisDetailViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

   useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'default';
      case 'Rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };
  
  const canPerformActions = currentUser && (currentUser.role === 'Guide' || currentUser.role === 'VC' || currentUser.role === 'Registrar');


  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className='flex justify-between items-start'>
                <div>
                    <Badge variant={getBadgeVariant(thesis.status)} className="mb-2">
                    {thesis.status}
                    </Badge>
                    <CardTitle className="text-2xl">{thesis.title}</CardTitle>
                    <CardDescription>
                    by <span className="font-semibold text-blue-800 dark:text-blue-400">{thesis.scholar.name}</span>, {thesis.department}
                    </CardDescription>
                </div>
                {currentUser ? (
                  <>
                  {canPerformActions && <AiActionButtons thesis={thesis} currentUser={currentUser} />}
                  </>
                ) : (
                  <div className="flex gap-2">
                    <Skeleton className="h-9 w-24" />
                    <Skeleton className="h-9 w-24" />
                  </div>
                )}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{thesis.abstract}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-muted-foreground mt-1" />
              <div>
                <p className="text-sm font-medium">Milestone</p>
                <p className="text-sm text-muted-foreground">{thesis.milestone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserIcon className="h-5 w-5 text-muted-foreground mt-1" />
              <div>
                <p className="text-sm font-medium">Guide</p>
                <p className="text-sm text-muted-foreground">{thesis.guide.name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground mt-1" />
              <div>
                <p className="text-sm font-medium">Submission Date</p>
                <p className="text-sm text-muted-foreground">{new Date(thesis.submissionDate).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Percent className="h-5 w-5 text-muted-foreground mt-1" />
              <div>
                <p className="text-sm font-medium">Plagiarism Score</p>
                <p className="text-sm text-muted-foreground">{thesis.plagiarismScore}%</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col items-start gap-2">
              <Separator />
              <div className="flex gap-2 pt-4">
                {thesis.thesisURL && (
                    <Button variant="outline" size="sm" asChild>
                        <Link href={thesis.thesisURL} target="_blank">
                            <Download className="mr-2 h-4 w-4" />
                            View Thesis PDF
                        </Link>
                    </Button>
                )}
                {thesis.plagiarismReportURL && (
                     <Button variant="outline" size="sm" asChild>
                        <Link href={thesis.plagiarismReportURL} target="_blank">
                            <Download className="mr-2 h-4 w-4" />
                            View Plagiarism Report
                        </Link>
                    </Button>
                )}
              </div>
            </CardFooter>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Examiners</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              <li className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{thesis.internalExaminer?.name || 'Not Assigned'}</p>
                  <p className="text-sm text-muted-foreground">Internal Examiner</p>
                </div>
                {thesis.internalExaminer && <Badge variant="default">Assigned</Badge>}
              </li>
              <li className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{thesis.externalExaminer?.name || 'Not Assigned'}</p>
                  <p className="text-sm text-muted-foreground">External Examiner</p>
                </div>
                {thesis.externalExaminer && <Badge variant="default">Assigned</Badge>}
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={activity} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
