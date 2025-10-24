'use client';

import { useState, useMemo } from 'react';
import { theses } from '@/lib/data';
import type { ThesisStatus } from '@/lib/types';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search } from 'lucide-react';
import Link from 'next/link';

const statusOptions: ThesisStatus[] = [
  'Approved',
  'Rejected',
  'With Guide',
  'With Registrar',
  'With VC',
  'Submitted',
  'Examiners Assigned',
  'Evaluation Pending'
];

const departmentOptions = [
    'all',
    'Kannada',
    'English',
    'Economics',
    'History',
    'Political Science',
    'Sociology',
    'Urdu',
    'Criminology and Forensic Science',
    'Psychology',
    'Journalism and Mass Communication',
    'Yoga Science',
    'Biochemistry',
    'Biotechnology',
    'Botany',
    'Chemistry',
    'Computer Science',
    'Environmental Science',
    'Food Technology',
    'Mathematics',
    'Microbiology',
    'Physics',
    'Statistics',
    'Zoology',
    'Commerce',
    'Management Studies',
    'Education',
    'Physical Education',
    'Applied Art',
    'Painting',
    'Sculpture',
    'Animation and Multimedia',
];

export default function ThesesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  const filteredTheses = useMemo(() => {
    return theses.filter((thesis) => {
      const searchMatch =
        thesis.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        thesis.scholar.name.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === 'all' || thesis.status === statusFilter;
      const departmentMatch =
        departmentFilter === 'all' || thesis.department === departmentFilter;
      return searchMatch && statusMatch && departmentMatch;
    });
  }, [searchTerm, statusFilter, departmentFilter]);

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
          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or scholar..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {statusOptions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by department" />
              </SelectTrigger>
              <SelectContent>
                {departmentOptions.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept === 'all' ? 'All Departments' : dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              {filteredTheses.map((thesis) => (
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
