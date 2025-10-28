
'use client';

import { useParams } from 'next/navigation';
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
import { Download, Award, ThumbsDown, Check, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';

function TimelineItem({ title, date, active = false }: { title: string; date?: string; active?: boolean }) {
    return (
        <div className="flex items-center gap-4">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${active ? 'bg-primary' : 'bg-muted'}`}>
                <Check className={`h-5 w-5 ${active ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
            </div>
            <div>
                <p className={`font-medium ${active ? 'text-primary' : ''}`}>{title}</p>
                {date && <p className="text-sm text-muted-foreground">{date}</p>}
            </div>
        </div>
    );
}

export default function VcEvaluationDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [thesis, setThesis] = useState<Thesis | undefined>(undefined);
  const [feedback, setFeedback] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState(thesis?.status || '');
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

  const handleAction = (newStatus: Thesis['status']) => {
    if (!thesis) return;
    setIsProcessing(true);
    setTimeout(() => {
      setStatus(newStatus);
      toast({
        title: `Thesis ${newStatus}`,
        description: `The thesis "${thesis.title}" has been updated.`,
      });
      setIsProcessing(false);
    }, 1000);
  };
  
  if (!thesis) {
    return <div className="p-6 space-y-8"><Skeleton className="h-96 w-full" /></div>;
  }
  
  const registrar = users.find(u => u.role === 'Registrar');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Evaluation Workflow</h1>
        <p className="text-muted-foreground">Final review and decision panel for thesis ID: {thesis.id}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl font-semibold">{thesis.title}</CardTitle>
                  <CardDescription>
                    by <Link href={`/dashboard/vc/scholars/${thesis.scholar.id}`} className="font-semibold text-primary hover:underline">{thesis.scholar.name}</Link> from {thesis.department}
                  </CardDescription>
                </div>
                <Badge variant={status === 'Awarded' || status === 'Approved' ? 'default' : 'secondary'} className="text-sm">{status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground p-4 bg-muted/50 rounded-md">{thesis.abstract}</p>
            </CardContent>
          </Card>
          
          <Card>
              <CardHeader><CardTitle>Final Decision Panel</CardTitle></CardHeader>
              <CardContent>
                   <div className="space-y-2">
                        <Label htmlFor="vc-remarks">VC Remarks / Revision Notes</Label>
                        <Textarea 
                            id="vc-remarks" 
                            value={feedback} 
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Provide justification for the final decision..."
                            rows={4}
                            disabled={isProcessing}
                        />
                   </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                    <Button variant="destructive" onClick={() => handleAction('Rejected')} disabled={isProcessing}>
                        <X className="mr-2 h-4 w-4" /> Reject Thesis
                    </Button>
                    <Button variant="outline" onClick={() => handleAction('With Registrar')} disabled={isProcessing}>
                        <RotateCcw className="mr-2 h-4 w-4" /> Return for Revision
                    </Button>
                    <Button onClick={() => handleAction('Approved')} disabled={isProcessing || status === 'Approved' || status === 'Awarded'}>
                        <Check className="mr-2 h-4 w-4" /> Approve
                    </Button>
                     <Button className="bg-yellow-500 hover:bg-yellow-600" onClick={() => handleAction('Awarded')} disabled={isProcessing || status !== 'Approved'}>
                        <Award className="mr-2 h-4 w-4" /> Mark as Awarded
                    </Button>
              </CardFooter>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Evaluation Timeline</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <TimelineItem title="Submitted by Scholar" date={new Date(thesis.submissionDate).toLocaleDateString()} active />
              <TimelineItem title="Guide Approved" date={new Date(new Date(thesis.submissionDate).setDate(new Date(thesis.submissionDate).getDate() + 2)).toLocaleDateString()} active={['With Registrar', 'With VC', 'Approved', 'Awarded'].includes(status)} />
              <TimelineItem title="RE Verified & Examiners Assigned" active={['With VC', 'Approved', 'Awarded'].includes(status)} />
              <TimelineItem title="Evaluation Completed" active={['With VC', 'Approved', 'Awarded'].includes(status)} />
              <TimelineItem title="Awaiting VC Decision" active={status === 'With VC'} />
              <TimelineItem title="Final Decision Made" active={status === 'Approved' || status === 'Awarded' || status === 'Rejected'} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Examiner Reports</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center justify-between">
                    <div>
                        <p className="font-medium">{thesis.internalExaminer?.name || 'Internal'}</p>
                        <p className="text-xs text-muted-foreground">Report Submitted</p>
                    </div>
                    <Button size="sm" variant="ghost" asChild><Link href="#">View</Link></Button>
                </li>
                 <li className="flex items-center justify-between">
                    <div>
                        <p className="font-medium">{thesis.externalExaminer?.name || 'External'}</p>
                        <p className="text-xs text-muted-foreground">Report Submitted</p>
                    </div>
                     <Button size="sm" variant="ghost" asChild><Link href="#">View</Link></Button>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
