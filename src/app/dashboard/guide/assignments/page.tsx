
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Loader2, Save, FolderKanban, Calendar as CalendarIcon, Upload, Filter, Search } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from '@/components/ui/dialog';
import { users, theses } from '@/lib/data'; // Mock data

const assignmentSchema = z.object({
  scholarId: z.string().min(1, "Please select a scholar."),
  title: z.string().min(3, "Title must be at least 3 characters long."),
  description: z.string().optional(),
  type: z.string().min(1, "Please select an assignment type."),
  dueDate: z.date({ required_error: "A due date is required."}),
  file: z.any().optional(),
});

type AssignmentForm = z.infer<typeof assignmentSchema>;

const assignmentTypes = ["Proposal Review", "Draft Evaluation", "Viva Prep", "Research Log"];

const mockAssignments = [
    { id: 'assign1', title: 'Literature Review Chapter 1', scholar: 'Aarav Sharma', type: 'Draft Evaluation', dueDate: '2024-09-15', status: 'Submitted' },
    { id: 'assign2', title: 'Prepare Viva Presentation', scholar: 'Bhavna Gupta', type: 'Viva Prep', dueDate: '2024-09-20', status: 'Assigned' },
    { id: 'assign3', title: 'Final Proposal Draft', scholar: 'Chetan Reddy', type: 'Proposal Review', dueDate: '2024-08-30', status: 'Approved' },
];


export default function GuideAssignmentsPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [open, setOpen] = useState(false);
  
  const [assignments, setAssignments] = useState(mockAssignments);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssignmentForm>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const myScholars = useMemo(() => {
      if (!currentUser) return [];
      return theses.filter(t => t.guide.id === currentUser.id).map(t => t.scholar);
  }, [currentUser]);

  const filteredAssignments = useMemo(() => {
    return assignments.filter(assignment => {
      const searchMatch = assignment.scholar.toLowerCase().includes(searchTerm.toLowerCase()) || assignment.title.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === 'All' || assignment.status === statusFilter;
      return searchMatch && statusMatch;
    });
  }, [assignments, searchTerm, statusFilter]);

  const onSubmit = (data: AssignmentForm) => {
    setIsSaving(true);
    console.log('New Assignment:', data);

    const scholarName = myScholars.find(s => s.name === data.scholarId)?.name || 'Unknown Scholar';

    setTimeout(() => {
      setAssignments(prev => [
          {
              id: `assign-${Date.now()}`,
              title: data.title,
              scholar: scholarName,
              type: data.type,
              dueDate: format(data.dueDate, 'yyyy-MM-dd'),
              status: 'Assigned'
          },
          ...prev
      ]);
      setIsSaving(false);
      setOpen(false);
      reset();
      toast({
        title: 'Assignment Created!',
        description: `Successfully assigned "${data.title}" to the scholar.`,
      });
    }, 1500);
  };
  
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved': return 'success' as any; // Assuming you have a success variant
      case 'Submitted': return 'default';
      case 'Rejected': return 'destructive';
      case 'Reviewed': return 'outline';
      case 'Assigned':
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2"><FolderKanban /> Assignments Management</h1>
          <p className="text-muted-foreground">Manage and evaluate all research-related tasks assigned to your scholars.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" /> New Assignment
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Create New Assignment</DialogTitle>
                        <DialogDescription>Assign a new task to one of your scholars.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="scholarId">Scholar</Label>
                            <Controller name="scholarId" control={control} render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger><SelectValue placeholder="Select a scholar" /></SelectTrigger>
                                    <SelectContent>
                                        {myScholars.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            )} />
                            {errors.scholarId && <p className="text-sm text-destructive">{errors.scholarId.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Controller name="title" control={control} render={({ field }) => <Input id="title" {...field} />} />
                            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Controller name="description" control={control} render={({ field }) => <Textarea id="description" {...field} />} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">Type</Label>
                                <Controller name="type" control={control} render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                                        <SelectContent>
                                            {assignmentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                )} />
                                {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dueDate">Due Date</Label>
                                <Controller name="dueDate" control={control} render={({ field }) => (
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant={"outline"} className="w-full justify-start text-left font-normal">
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent>
                                    </Popover>
                                )} />
                                {errors.dueDate && <p className="text-sm text-destructive">{errors.dueDate.message}</p>}
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="file">Attach File (Optional)</Label>
                            <Input id="file" type="file" />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : <><Save className="mr-2 h-4 w-4" /> Save Assignment</>}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle>All Assignments</CardTitle>
                    <CardDescription>A log of all tasks assigned to your scholars.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                     <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Statuses</SelectItem>
                            <SelectItem value="Assigned">Assigned</SelectItem>
                            <SelectItem value="Submitted">Submitted</SelectItem>
                            <SelectItem value="Reviewed">Reviewed</SelectItem>
                            <SelectItem value="Approved">Approved</SelectItem>
                            <SelectItem value="Rejected">Rejected</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </CardHeader>
        <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Scholar</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredAssignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                            <TableCell className="font-medium">{assignment.title}</TableCell>
                            <TableCell>{assignment.scholar}</TableCell>
                            <TableCell>{assignment.type}</TableCell>
                            <TableCell>{format(new Date(assignment.dueDate), 'PPP')}</TableCell>
                            <TableCell><Badge variant={getBadgeVariant(assignment.status)}>{assignment.status}</Badge></TableCell>
                            <TableCell>
                                <Button variant="ghost" size="sm">View Details</Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {filteredAssignments.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center h-24">No assignments found.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
