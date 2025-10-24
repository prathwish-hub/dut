
'use client';

import { useState, useMemo } from 'react';
import { theses as allTheses, examiners } from '@/lib/data';
import type { Thesis, Examiner } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { User, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function ExaminersPage() {
  const [theses, setTheses] = useState<Thesis[]>(allTheses);
  const [assignments, setAssignments] = useState<Record<string, { internal?: string; external?: string }>>({});

  const { toast } = useToast();

  const thesesNeedingAssignment = useMemo(() => {
    return theses.filter(
      (thesis) => thesis.status === 'With Registrar' && !thesis.internalExaminer && !thesis.externalExaminer
    );
  }, [theses]);

  const handleAssignmentChange = (thesisId: string, examinerType: 'internal' | 'external', examinerName: string) => {
    setAssignments(prev => ({
      ...prev,
      [thesisId]: {
        ...prev[thesisId],
        [examinerType]: examinerName,
      }
    }));
  };

  const handleConfirmAssignments = (thesisId: string) => {
    const assignment = assignments[thesisId];
    if (!assignment || !assignment.internal || !assignment.external) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter names for both an internal and an external examiner.',
      });
      return;
    }

    if (assignment.internal === assignment.external) {
      toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Internal and external examiners cannot be the same person.',
      });
      return;
    }

    setTheses(prevTheses => 
      prevTheses.map(thesis => {
        if (thesis.id === thesisId) {
          return {
            ...thesis,
            status: 'Examiners Assigned',
            internalExaminer: { 
                id: `int-ex-${thesisId}`, 
                name: assignment.internal!, 
                role: 'Internal Examiner', 
                department: thesis.department,
                avatarUrl: `https://picsum.photos/seed/${assignment.internal}/40/40`
            },
            externalExaminer: {
                id: `ext-ex-${thesisId}`, 
                name: assignment.external!, 
                role: 'External Examiner', 
                department: thesis.department,
                avatarUrl: `https://picsum.photos/seed/${assignment.external}/40/40`
            },
          };
        }
        return thesis;
      })
    );
    
    toast({
      title: 'Success',
      description: `Examiners have been successfully assigned for thesis "${theses.find(t => t.id === thesisId)?.title}".`,
    });
  };

  const assignedTheses = useMemo(() => {
    return theses.filter(
      (thesis) => thesis.status === 'Examiners Assigned' || (thesis.internalExaminer && thesis.externalExaminer)
    );
  }, [theses]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Assign Examiners</h1>
        <p className="text-muted-foreground">
          Assign internal and external examiners to theses awaiting evaluation.
        </p>
      </div>

      {thesesNeedingAssignment.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {thesesNeedingAssignment.map((thesis) => (
            <Card key={thesis.id}>
              <CardHeader>
                <CardTitle className="text-lg">
                  <Link href={`/dashboard/theses/${thesis.id}`} className="hover:underline">
                    {thesis.title}
                  </Link>
                </CardTitle>
                <CardDescription>
                  <span className="text-blue-800 dark:text-blue-400">{thesis.scholar.name}</span> - {thesis.department}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                    <label className="text-sm font-medium">Internal Examiner</label>
                    <Input 
                        placeholder="Enter Internal Examiner Name" 
                        onChange={(e) => handleAssignmentChange(thesis.id, 'internal', e.target.value)}
                    />
                </div>
                 <div className="grid gap-2">
                    <label className="text-sm font-medium">External Examiner</label>
                    <Input 
                        placeholder="Enter External Examiner Name"
                        onChange={(e) => handleAssignmentChange(thesis.id, 'external', e.target.value)}
                    />
                </div>
              </CardContent>
               <CardFooter>
                <Button onClick={() => handleConfirmAssignments(thesis.id)}>Confirm Assignments</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                <h3 className="text-xl font-semibold">All Caught Up!</h3>
                <p className="text-muted-foreground mt-2">There are no theses currently awaiting examiner assignment.</p>
            </CardContent>
        </Card>
      )}

      <Separator />

       <div>
        <h2 className="text-2xl font-bold tracking-tight">Recently Assigned</h2>
        <p className="text-muted-foreground">
          View theses that have already had examiners assigned.
        </p>
      </div>
       <div className="space-y-4">
        {assignedTheses.map(thesis => (
          <Card key={thesis.id}>
            <CardContent className="p-4 grid md:grid-cols-3 items-center gap-4">
               <div className="md:col-span-1">
                 <Link href={`/dashboard/theses/${thesis.id}`} className="font-semibold hover:underline text-primary">
                    {thesis.title}
                  </Link>
                  <p className="text-sm text-blue-800 dark:text-blue-400">{thesis.scholar.name}</p>
               </div>
               <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <div>
                        <p className="text-sm font-medium">{thesis.internalExaminer?.name}</p>
                        <p className="text-xs text-muted-foreground">Internal Examiner</p>
                    </div>
                  </div>
                   <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                     <div>
                        <p className="text-sm font-medium">{thesis.externalExaminer?.name}</p>
                        <p className="text-xs text-muted-foreground">External Examiner</p>
                    </div>
                  </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
