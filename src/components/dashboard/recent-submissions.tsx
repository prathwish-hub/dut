import { theses as allTheses } from '@/lib/data';
import type { Thesis } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';

interface RecentSubmissionsProps {
    theses?: Thesis[];
}

export function RecentSubmissions({ theses = allTheses }: RecentSubmissionsProps) {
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

  const recentTheses = theses.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime()).slice(0, 4);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Submissions</CardTitle>
        <CardDescription>The latest theses submitted for review.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentTheses.map((thesis) => (
          <div key={thesis.id} className="flex items-center gap-4">
            <Avatar className="hidden h-9 w-9 sm:flex">
              <AvatarImage src={thesis.scholar.avatarUrl} alt="Avatar" />
              <AvatarFallback>{thesis.scholar.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
              <Link href={`/dashboard/theses/${thesis.id}`} className="text-sm font-medium leading-none hover:underline text-primary">
                {thesis.title}
              </Link>
              <p className="text-sm text-blue-800 dark:text-blue-400">{thesis.scholar.name}</p>
            </div>
            <div className="ml-auto">
              <Badge variant={getBadgeVariant(thesis.status)}>{thesis.status}</Badge>
            </div>
          </div>
        ))}
        <Button variant="outline" className="w-full" asChild>
            <Link href="/dashboard/theses">
                View All Submissions
                <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
