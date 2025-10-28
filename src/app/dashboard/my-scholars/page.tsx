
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
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

export default function MyScholarsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [scholarsTheses, setScholarsTheses] = useState<Thesis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);
      if (user.role === 'Guide') {
        const filteredTheses = allTheses.filter(t => t.guide.id === user.id);
        setScholarsTheses(filteredTheses);
      }
    }
    setIsLoading(false);
  }, []);
  
  const getStatusProgress = (status: string) => {
    const statusOrder = ['Submitted', 'With Guide', 'With Registrar', 'Examiners Assigned', 'Evaluation Pending', 'With VC', 'Approved'];
    const index = statusOrder.indexOf(status);
    if (index === -1) return 0;
    return ((index + 1) / statusOrder.length) * 100;
  };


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

  if (isLoading) {
      return (
          <div className="space-y-6">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-6 w-72" />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <Skeleton className="h-64 w-full" />
                  <Skeleton className="h-64 w-full" />
                  <Skeleton className="h-64 w-full" />
              </div>
          </div>
      )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Scholars</h1>
        <p className="text-muted-foreground">
          Track the progress of your assigned scholars.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {scholarsTheses.map(thesis => (
          <Card key={thesis.id}>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src={thesis.scholar.avatarUrl} />
                  <AvatarFallback>{thesis.scholar.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg text-blue-800 dark:text-blue-400">
                     <Link href={`/dashboard/guide/scholar/${thesis.id}`} className="hover:underline">
                        {thesis.scholar.name}
                     </Link>
                  </CardTitle>
                  <CardDescription>{thesis.department}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href={`/dashboard/theses/${thesis.id}`} className="font-semibold text-primary hover:underline leading-tight">
                {thesis.title}
              </Link>
              <div className="space-y-2">
                 <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant={getBadgeVariant(thesis.status)}>{thesis.status}</Badge>
                 </div>
                <Progress value={getStatusProgress(thesis.status)} aria-label={`${thesis.status} progress`} />
              </div>
              
               <div className="text-xs text-muted-foreground pt-2">
                  Submitted on: {new Date(thesis.submissionDate).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
       {scholarsTheses.length === 0 && !isLoading && (
        <Card>
            <CardContent className="p-8 text-center">
                <h3 className="text-xl font-semibold">No Scholars Assigned</h3>
                <p className="text-muted-foreground mt-2">You currently have no scholars assigned to you.</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}

    