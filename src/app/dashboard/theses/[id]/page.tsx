
'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { theses as allTheses } from '@/lib/data';
import type { Thesis } from '@/lib/types';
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

export default function ThesisDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [thesis, setThesis] = useState<Thesis | undefined>(undefined);
  const [feedback, setFeedback] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState(thesis?.status || 'With Guide');

  const { toast } = useToast();

  useEffect(() => {
    if (id) {
      const foundThesis = allTheses.find((t) => t.id === id);
      setThesis(foundThesis);
      if (foundThesis) {
        setStatus(foundThesis.status);
      }
    }
  }, [id]);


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
    <div className="p-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-blue-800 dark:text-blue-300">Thesis Review</h1>
        <p className="text-muted-foreground">
          Review and take action on the submitted thesis.
        </p>
      </div>

      {/* Thesis Card */}
      <Card className="shadow-md border-blue-100 dark:border-blue-900">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-blue-700 dark:text-blue-400">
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
