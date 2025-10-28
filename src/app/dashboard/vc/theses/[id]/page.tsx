
'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { theses as allTheses, users } from '@/lib/data';
import type { Thesis, User, Activity } from '@/lib/types';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { activityLog } from '@/lib/data';
import { Download, Award, ThumbsDown, Check } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function VcThesisDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [thesis, setThesis] = useState<Thesis | undefined>(undefined);
  const [feedback, setFeedback] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState(thesis?.status || '');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const { toast } = useToast();
  
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);


  useEffect(() => {
    if (id) {
      const foundThesis = allTheses.find((t) => t.id === id);
      setThesis(foundThesis);
      if (foundThesis) {
        setStatus(foundThesis.status);
      }
    }
  }, [id]);

  const handleAction = (newStatus: 'Approved' | 'Rejected' | 'Awarded') => {
    if (!thesis) return;
    setIsProcessing(true);

    setTimeout(() => {
      setStatus(newStatus);
      // In a real app, update Firestore here
      setThesis(prev => prev ? {...prev, status: newStatus as any } : undefined);
      
      toast({
        title: `Thesis ${newStatus}`,
        description: `The thesis "${thesis.title}" has been marked as ${newStatus}.`,
      });
      setIsProcessing(false);
    }, 1000);
  };

  const getStatusProgress = (status: string) => {
    const order = ['Submitted', 'With Guide', 'With Registrar', 'Examiners Assigned', 'Evaluation Pending', 'With VC', 'Approved', 'Awarded'];
    const index = order.indexOf(status);
    return ((index + 1) / order.length) * 100;
  };
  
  const getBadgeVariant = (status: string) => {
    if (status === 'Approved' || status === 'Awarded') return 'default';
    if (status === 'Rejected') return 'destructive';
    return 'secondary';
  }

  if (!thesis) {
    return <div className="p-6 space-y-8"><Skeleton className="h-96 w-full" /></div>;
  }
  
  const registrar = users.find(u => u.role === 'Registrar');


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Super Admin: Thesis Review</h1>
        <p className="text-muted-foreground">Full oversight and final approval authority.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-xl font-semibold">{thesis.title}</CardTitle>
                        <Badge variant={getBadgeVariant(status)} className="text-sm">{status}</Badge>
                    </div>
                    <CardDescription>
                        by <span className="font-semibold text-blue-800 dark:text-blue-400">{thesis.scholar.name}</span> from {thesis.department}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <p className="text-sm text-muted-foreground mb-2">Workflow Progress</p>
                        <Progress value={getStatusProgress(status)} />
                    </div>
                    <div className="border rounded-lg p-4 bg-muted/30">
                        <h4 className="font-semibold mb-2">Abstract</h4>
                        <p className="text-sm text-muted-foreground">{thesis.abstract}</p>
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
                <CardFooter className="flex flex-col gap-4 items-start">
                    <Separator />
                    <div className="w-full">
                        <Label htmlFor="vc-feedback">VC Comments / Final Remarks</Label>
                        <Textarea
                            id="vc-feedback"
                            placeholder="Add final comments for the record..."
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            disabled={isProcessing}
                            className="w-full mt-2"
                        />
                    </div>
                    <div className="flex justify-end gap-3 w-full">
                        <Button variant="destructive" onClick={() => handleAction('Rejected')} disabled={isProcessing}>
                            <ThumbsDown className="mr-2 h-4 w-4" /> Return to Registrar
                        </Button>
                        <Button variant="secondary" onClick={() => handleAction('Approved')} disabled={isProcessing || status === 'Approved' || status === 'Awarded'}>
                            <Check className="mr-2 h-4 w-4" /> Approve
                        </Button>
                         <Button onClick={() => handleAction('Awarded')} disabled={isProcessing || status !== 'Approved'}>
                            <Award className="mr-2 h-4 w-4" /> Mark as Awarded
                        </Button>
                    </div>
                </CardFooter>
            </Card>
        </div>
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Workflow Trail</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <div className="flex items-center gap-3">
                       <Avatar className="h-8 w-8">
                           <AvatarImage src={thesis.scholar.avatarUrl} />
                           <AvatarFallback>{thesis.scholar.name[0]}</AvatarFallback>
                       </Avatar>
                       <div>
                           <p className="font-medium">{thesis.scholar.name}</p>
                           <p className="text-muted-foreground">Scholar</p>
                       </div>
                    </div>
                     <div className="flex items-center gap-3">
                       <Avatar className="h-8 w-8">
                           <AvatarImage src={thesis.guide.avatarUrl} />
                           <AvatarFallback>{thesis.guide.name[0]}</AvatarFallback>
                       </Avatar>
                       <div>
                           <p className="font-medium">{thesis.guide.name}</p>
                           <p className="text-muted-foreground">Guide</p>
                       </div>
                    </div>
                     {registrar && <div className="flex items-center gap-3">
                       <Avatar className="h-8 w-8">
                           <AvatarImage src={registrar.avatarUrl} />
                           <AvatarFallback>{registrar.name[0]}</AvatarFallback>
                       </Avatar>
                       <div>
                           <p className="font-medium">{registrar.name}</p>
                           <p className="text-muted-foreground">Registrar</p>
                       </div>
                    </div>}
                </CardContent>
            </Card>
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
                            {thesis.internalExaminer && <Badge variant="outline">Assigned</Badge>}
                        </li>
                        <li className="flex items-center justify-between">
                            <div>
                            <p className="font-medium">{thesis.externalExaminer?.name || 'Not Assigned'}</p>
                            <p className="text-sm text-muted-foreground">External Examiner</p>
                            </div>
                            {thesis.externalExaminer && <Badge variant="outline">Assigned</Badge>}
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
