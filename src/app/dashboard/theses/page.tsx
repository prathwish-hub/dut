import { theses } from '@/lib/data';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import Link from 'next/link';

export default function ThesesPage() {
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Thesis Submissions</CardTitle>
          <CardDescription>
            Browse and manage all thesis submissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search theses..." className="pl-8" />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scholar</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Plagiarism</TableHead>
                <TableHead>Submitted On</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {theses.map((thesis) => (
                <TableRow key={thesis.id} className="cursor-pointer hover:bg-muted/50">
                  <TableCell>
                    <Link href={`/dashboard/theses/${thesis.id}`} className="font-medium text-primary hover:underline">
                      {thesis.scholar.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`/dashboard/theses/${thesis.id}`} className="block max-w-xs truncate hover:underline">
                        {thesis.title}
                    </Link>
                  </TableCell>
                  <TableCell>{thesis.department}</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(thesis.status)}>
                      {thesis.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{thesis.plagiarismScore}%</TableCell>
                  <TableCell>{thesis.submissionDate}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
