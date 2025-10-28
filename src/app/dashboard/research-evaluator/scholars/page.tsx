
'use client';

import { useState, useMemo, useEffect } from 'react';
import { theses as allTheses } from '@/lib/data';
import type { Thesis, User } from '@/lib/types';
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
import { Button } from '@/components/ui/button';

export default function EvaluatorScholarsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [evaluatedScholars, setEvaluatedScholars] = useState<Thesis[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);
      if (user.role === 'ResearchEvaluator') {
        setEvaluatedScholars(allTheses.filter(t => t.assignedEvaluatorId === user.id));
      }
    }
  }, []);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Scholars</h1>
        <p className="text-muted-foreground">
          A list of all scholars whose theses you are evaluating or have evaluated.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {evaluatedScholars.map(thesis => (
          <Card key={thesis.id}>
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar>
                <AvatarImage src={thesis.scholar.avatarUrl} />
                <AvatarFallback>{thesis.scholar.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{thesis.scholar.name}</CardTitle>
                <CardDescription>{thesis.department}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-primary">{thesis.title}</p>
                <p className="text-xs text-muted-foreground">Guide: {thesis.guide.name}</p>
              </div>
              <div className="flex justify-between items-center">
                 <Badge variant={getBadgeVariant(thesis.status)}>{thesis.status}</Badge>
                 <Button variant="ghost" size="sm" asChild>
                    <Link href={`/dashboard/guide/scholar/${thesis.id}`}>View Profile</Link>
                 </Button>
              </div>
            </CardContent>
          </Card>
        ))}
         {evaluatedScholars.length === 0 && (
            <Card className="md:col-span-3">
                <CardContent className="p-8 text-center">
                    <h3 className="text-xl font-semibold">No Scholars Found</h3>
                    <p className="text-muted-foreground mt-2">There are no scholars assigned to you for evaluation yet.</p>
                </CardContent>
            </Card>
        )}
      </div>
    </div>
  );
}

    
