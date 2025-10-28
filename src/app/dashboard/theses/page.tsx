
'use client';

import { useState, useMemo, useEffect } from 'react';
import { theses as allTheses } from '@/lib/data';
import type { Thesis, ThesisStatus, User } from '@/lib/types';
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
import { ArrowUpDown, BookOpen, CheckCircle, Clock, Search, XCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const statusOptions: ThesisStatus[] = [
  'Submitted',
  'With Guide',
  'With Registrar',
  'Approved',
  'Rejected',
  'Examiners Assigned',
  'Evaluation Pending',
  'With Evaluator',
  'Evaluation Completed',
];

const departmentOptions = [
    'All Departments', 'Kannada', 'English', 'Economics', 'History', 'Political Science', 'Sociology', 'Urdu', 'Criminology and Forensic Science', 'Psychology', 'Journalism and Mass Communication', 'Yoga Science', 'Biochemistry', 'Biotechnology', 'Botany', 'Chemistry', 'Computer Science', 'Environmental Science', 'Food Technology', 'Mathematics', 'Microbiology', 'Physics', 'Statistics', 'Zoology', 'Commerce', 'Management Studies', 'Education', 'Physical Education', 'Applied Art', 'Painting', 'Sculpture', 'Animation and Multimedia'
];

type SortKey = 'scholar.name' | 'submissionDate' | 'plagiarismScore';

export default function ThesesPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All Departments');
  const [sortKey, setSortKey] = useState<SortKey>('submissionDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const relevantTheses = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'Guide') {
      return allTheses.filter(thesis => thesis.guide.id === currentUser.id);
    }
    // For Registrar and VC, show all theses
    return allTheses;
  }, [currentUser]);

  const filteredAndSortedTheses = useMemo(() => {
    let filtered = relevantTheses;
    
    filtered = filtered.filter((thesis) => {
      const searchMatch =
        thesis.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        thesis.scholar.name.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === 'all' || thesis.status === statusFilter;
      const departmentMatch =
        departmentFilter === 'All Departments' || thesis.department === departmentFilter;
      return searchMatch && statusMatch && departmentMatch;
    });

    filtered.sort((a, b) => {
      let valA, valB;

      if (sortKey === 'scholar.name') {
        valA = a.scholar.name;
        valB = b.scholar.name;
      } else if (sortKey === 'submissionDate') {
        valA = new Date(a.submissionDate);
        valB = new Date(b.submissionDate);
      } else { // plagiarismScore
        valA = a.plagiarismScore;
        valB = b.plagiarismScore;
      }

      if (valA < valB) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (valA > valB) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filtered;
  }, [searchTerm, statusFilter, departmentFilter, sortKey, sortDirection, relevantTheses]);

  const stats = useMemo(() => {
    if (!currentUser) return null;
    const theses = relevantTheses;
    const total = theses.length;
    const pending = theses.filter(t => t.status === 'With Guide').length;
    const approved = theses.filter(t => t.status === 'Approved').length;
    const rejected = theses.filter(t => t.status === 'Rejected').length;
    return { total, pending, approved, rejected };
  }, [currentUser, relevantTheses]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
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

  const getSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUpDown className="ml-2 h-4 w-4" />
    ) : (
      <ArrowUpDown className="ml-2 h-4 w-4" />
    );
  };

  if (!isClient) {
    return null; // Or a loading skeleton
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thesis Submissions</h1>
        <p className="text-muted-foreground">
          {currentUser?.role === 'Guide' ? 'Browse and manage submissions from your scholars.' : 'Browse and manage all thesis submissions.'}
        </p>
      </div>

       {currentUser?.role === 'Guide' && stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Theses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approved}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rejected}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Submissions Overview</CardTitle>
           <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <div className="relative">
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
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort('scholar.name')}>
                    Scholar
                    {getSortIcon('scholar.name')}
                  </Button>
                </TableHead>
                <TableHead>Title</TableHead>
                {currentUser?.role !== 'Guide' && <TableHead>Guide</TableHead>}
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                   <Button variant="ghost" onClick={() => handleSort('submissionDate')}>
                    Submitted On
                    {getSortIcon('submissionDate')}
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedTheses.map((thesis) => (
                <TableRow key={thesis.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Link href={`/dashboard/theses/${thesis.id}`} className="font-medium text-blue-800 dark:text-blue-400 hover:underline">
                      {thesis.scholar.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`/dashboard/theses/${thesis.id}`} className="block max-w-xs truncate hover:underline">
                        {thesis.title}
                    </Link>
                  </TableCell>
                  {currentUser?.role !== 'Guide' && <TableCell>{thesis.guide.name}</TableCell>}
                  <TableCell>{thesis.department}</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(thesis.status)}>
                      {thesis.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(thesis.submissionDate).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
               {filteredAndSortedTheses.length === 0 && (
                <TableRow>
                    <TableCell colSpan={currentUser?.role !== 'Guide' ? 6 : 5} className="h-24 text-center">
                        No theses found.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
