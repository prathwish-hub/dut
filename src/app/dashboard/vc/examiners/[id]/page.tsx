
'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import { examiners as allExaminers, theses, evaluations } from '@/lib/data';
import type { Examiner, Thesis, Evaluation } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Building,
  Mail,
  Phone,
  Book,
  UserCheck,
  FileText,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function VCExaminerProfilePage() {
  const params = useParams();
  const id = params?.id as string;
  const [examiner, setExaminer] = useState<Examiner | null>(null);

  useEffect(() => {
    if (id) {
      setExaminer(allExaminers.find((e) => e.id === id) || null);
    }
  }, [id]);

  const assignedTheses = useMemo(() => {
    if (!examiner?.assignedTheses) return [];
    return theses.filter(thesis => examiner.assignedTheses?.includes(thesis.id));
  }, [examiner]);

  const submittedEvaluations = useMemo(() => {
    if (!examiner) return [];
    return evaluations.filter(ev => ev.examinerId === examiner.id);
  }, [examiner]);


  if (!examiner) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Examiner Not Found</CardTitle>
          <CardDescription>The requested examiner profile could not be loaded.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex flex-row items-center gap-6 space-y-0">
          <Avatar className="h-24 w-24">
            <AvatarImage src={examiner.avatarUrl} alt={examiner.name} />
            <AvatarFallback>{examiner.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-3xl">{examiner.name}</CardTitle>
            <CardDescription className="text-lg">{examiner.specialization}</CardDescription>
            <div className="flex items-center gap-4 mt-2">
              <Badge variant="outline">{examiner.examinerType}</Badge>
              <Badge variant={examiner.active ? 'default' : 'destructive'}>{examiner.active ? 'Active' : 'Suspended'}</Badge>
              <Badge variant={examiner.verified ? 'default' : 'secondary'}>{examiner.verified ? 'Verified' : 'Unverified'}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mt-4">
             <div className="flex items-center gap-2 text-muted-foreground">
                <Building className="h-4 w-4" />
                <span>{examiner.institute}</span>
             </div>
             <div className="flex items-center gap-2 text-muted-foreground">
                <Book className="h-4 w-4" />
                <span>{examiner.department}</span>
             </div>
             <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>{examiner.name.toLowerCase().replace(/\s/g, '.')}@example.com</span>
             </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" /> Assigned Theses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Thesis Title</TableHead>
                  <TableHead>Scholar</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignedTheses.map(thesis => (
                  <TableRow key={thesis.id}>
                    <TableCell>
                      <Link href={`/dashboard/vc/theses/${thesis.id}`} className="font-medium hover:underline text-primary">
                        {thesis.title}
                      </Link>
                    </TableCell>
                    <TableCell>{thesis.scholar.name}</TableCell>
                    <TableCell><Badge variant="secondary">{thesis.status}</Badge></TableCell>
                  </TableRow>
                ))}
                 {assignedTheses.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center h-24">No theses currently assigned.</TableCell>
                  </TableRow>
                 )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" /> Submitted Evaluations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Thesis</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Submitted On</TableHead>
                  <TableHead>Report</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submittedEvaluations.map(ev => {
                  const thesis = theses.find(t => t.id === ev.thesisId);
                  return (
                    <TableRow key={ev.id}>
                      <TableCell className="font-medium truncate max-w-xs">
                         {thesis ? (
                           <Link href={`/dashboard/vc/theses/${thesis.id}`} className="hover:underline text-primary">
                            {thesis.title}
                           </Link>
                         ) : 'Unknown Thesis'}
                      </TableCell>
                      <TableCell>{ev.score}/100</TableCell>
                      <TableCell>{new Date(ev.submittedOn).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={ev.fileUrl} target="_blank">View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {submittedEvaluations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">No evaluation reports submitted yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
