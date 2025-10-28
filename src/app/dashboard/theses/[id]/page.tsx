
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { theses as allTheses, users } from '@/lib/data';
import type { Thesis, User } from '@/lib/types';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ThesisDetailView from '@/components/dashboard/thesis-detail-view';
import { activityLog } from '@/lib/data';
import { Download, Award } from 'lucide-react';
import Link from 'next/link';

export default function ThesisDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [thesis, setThesis] = useState<Thesis | undefined>(undefined);
  const [feedback, setFeedback] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState(thesis?.status || 'With Guide');

  const { toast } = useToast();

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        const user = JSON.parse(storedUser);
        setCurrentUser(user);
        if (user.role === 'VC') {
            router.replace(`/dashboard/vc/theses/${id}`);
            return;
        }
    }

    if (id) {
      const foundThesis = allTheses.find((t) => t.id === id);
      setThesis(foundThesis);
      if (foundThesis) {
        setStatus(foundThesis.status);
      }
    }
  }, [id, router]);


  const handleAction = async (action: 'Approved' | 'Rejected') => {
    setIsProcessing(true);

    // Simulate Firestore update delay (replace with Firestore call later)
    setTimeout(() => {
      setStatus(action);
      toast({
        title: `Thesis ${action}`,
      });
      setIsProcessing(false);
    }, 1000);
  };

  if (thesis === undefined) {
    return (
      <div className="p-6 space-y-8">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-6 w-2/3" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
             <Skeleton className="h-24 w-full" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-24" />
          </CardFooter>
        </Card>
      </div>
    )
  }

  if (!thesis) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Thesis Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              No thesis found for ID: <strong>{id}</strong>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }
  const thesisActivity = activityLog.filter(a => a.details?.includes(thesis.title) || a.user.name === thesis.scholar.name);


  const getStatusProgress = (status: string) => {
    const order = [
      'Submitted',
      'With Guide',
      'With Registrar',
      'Examiners Assigned',
      'Evaluation Pending',
      'With VC',
      'Approved',
    ];
    const index = order.indexOf(status);
    return ((index + 1) / order.length) * 100;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thesis Review</h1>
        <p className="text-muted-foreground">
          Review and take action on the submitted thesis.
        </p>
      </div>

      {/* Thesis Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            {thesis.title}
          </CardTitle>
          <CardDescription>
            Scholar: <strong>{thesis.scholar.name}</strong> <br />
            Department: {thesis.department}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Current Status</span>
            <Badge
              variant={
                status === 'Approved'
                  ? 'default'
                  : status === 'Rejected'
                  ? 'destructive'
                  : 'secondary'
              }
            >
              {status}
            </Badge>
          </div>
          <Progress value={getStatusProgress(status)} />

          <div className="space-y-2 text-sm">
            <p>
              <strong>Submission Date:</strong>{' '}
              {new Date(thesis.submissionDate).toLocaleDateString()}
            </p>
            <p>
              <strong>Plagiarism:</strong> {thesis.plagiarismScore}%
            </p>
            <p>
              <strong>Guide:</strong> {thesis.guide.name}
            </p>
          </div>

          <div className="border rounded-md p-3 bg-muted/30">
            <p className="text-sm text-muted-foreground">
              <strong>Abstract:</strong> {thesis.abstract || 'No abstract provided.'}
            </p>
          </div>
          
           <div className="flex gap-2 pt-2">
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
        </CardContent>

        {/* Feedback & Actions */}
        <CardFooter className="flex flex-col gap-4 items-end">
          <Textarea
            placeholder="Add feedback or comments (optional)"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            disabled={isProcessing}
            className="w-full"
          />

          <div className="flex justify-end gap-3">
            <Button
              variant="destructive"
              disabled={isProcessing}
              onClick={() => handleAction('Rejected')}
            >
              Reject
            </Button>
            <Button
              variant="default"
              disabled={isProcessing}
              onClick={() => handleAction('Approved')}
            >
              Approve
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
