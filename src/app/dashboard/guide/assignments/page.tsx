
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { PlusCircle, Loader2, Save, FolderKanban, Calendar as CalendarIcon, Upload, Filter, Search, Check, ChevronsUpDown, FileText, MessageSquare } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import Link from 'next/link';

const assignmentSchema = z.object({
  scholarIds: z.array(z.string()).min(1, "Please select at least one scholar."),
  title: z.string().min(3, "Title must be at least 3 characters long."),
  description: z.string().optional(),
  type: z.string().min(1, "Please select an assignment type."),
  dueDate: z.date({ required_error: "A due date is required."}),
  file: z.any().optional(),
});

type AssignmentForm = z.infer<typeof assignmentSchema>;

const assignmentTypes = ["Proposal Review", "Draft Evaluation", "Viva Prep", "Research Log"];

const mockAssignments = [
    { id: 'assign1', title: 'Literature Review Chapter 1', scholar: 'Aarav Sharma', scholarId: 'user-1', type: 'Draft Evaluation', dueDate: '2024-09-15', status: 'Submitted', scholarRemarks: 'Completed the initial draft. Looking forward to feedback.', scholarFileURL: '/mock-files/lit-review.pdf' },
    { id: 'assign2', title: 'Prepare Viva Presentation', scholar: 'Bhavna Gupta', scholarId: 'user-2', type: 'Viva Prep', dueDate: '2024-09-20', status: 'Assigned', scholarRemarks: '', scholarFileURL: '' },
    { id: 'assign3', title: 'Final Proposal Draft', scholar: 'Chetan Reddy', scholarId: 'user-3', type: 'Proposal Review', dueDate: '2024-08-30', status: 'Approved', scholarRemarks: 'Incorporated all feedback. Ready for review.', scholarFileURL: '/mock-files/proposal.pdf' },
];

type Assignment = typeof mockAssignments[0];


export default function GuideAssignmentsPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [viewedAssignment, setViewedAssignment] = useState<Assignment | null>(null);
  
  const [assignments, setAssignments] = useState(mockAssignments);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AssignmentForm>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      scholarIds: [],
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

    const newAssignments = data.scholarIds.map(scholarId => {
      const scholarName = myScholars.find(s => s.name === scholarId)?.name || 'Unknown Scholar';
      return {
          id: `assign-${Date.now()}-${scholarId}`,
          title: data.title,
          scholar: scholarName,
          scholarId,
          type: data.type,
          dueDate: format(data.dueDate, 'yyyy-MM-dd'),
          status: 'Assigned',
          scholarRemarks: '',
          scholarFileURL: ''
      }
    });

    setTimeout(() => {
      setAssignments(prev => [...newAssignments, ...prev]);
      setIsSaving(false);
      setOpen(false);
      reset();
      toast({
        title: 'Assignments Created!',
        description: `Successfully assigned "${data.title}" to ${data.scholarIds.length} scholar(s).`,
      });
    }, 1500);
  };
  
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved': return 'success' as any;
      case 'Submitted': return 'default';
      case 'Rejected': return 'destructive';
      case 'Reviewed': return 'outline';
      case 'Assigned':
      default:
        return 'secondary';
    }
  };
  
  const watchedScholarIds = watch('scholarIds') || [];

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
                        <DialogDescription>Assign a new task to one or more scholars.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                         <div className="space-y-2">
                            <Label htmlFor="scholarIds">Scholars</Label>
                            <Controller
                                name="scholarIds"
                                control={control}
                                render={({ field }) => (
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                className="w-full justify-between"
                                            >
                                                {watchedScholarIds.length > 0 ? `${watchedScholarIds.length} scholar(s) selected` : "Select scholar(s)..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command>
                                                <CommandInput placeholder="Search scholars..." />
                                                <CommandEmpty>No scholars found.</CommandEmpty>
                                                <CommandGroup>
                                                    <ScrollArea className="h-48">
                                                        <CommandItem
                                                          onSelect={() => {
                                                            const allScholarNames = myScholars.map(s => s.name);
                                                            if (watchedScholarIds.length === allScholarNames.length) {
                                                              setValue('scholarIds', []);
                                                            } else {
                                                              setValue('scholarIds', allScholarNames);
                                                            }
                                                          }}
                                                        >
                                                          <Checkbox
                                                            className="mr-2"
                                                            checked={watchedScholarIds.length > 0 && watchedScholarIds.length === myScholars.length}
                                                            onCheckedChange={(checked) => {
                                                              const allScholarNames = myScholars.map(s => s.name);
                                                              return checked ? setValue('scholarIds', allScholarNames) : setValue('scholarIds', []);
                                                            }}
                                                          />
                                                          Select All
                                                        </CommandItem>
                                                        {myScholars.map(scholar => (
                                                            <CommandItem
                                                                key={scholar.name}
                                                                value={scholar.name}
                                                                onSelect={() => {
                                                                    const selected = watchedScholarIds.includes(scholar.name);
                                                                    if (selected) {
                                                                        setValue('scholarIds', watchedScholarIds.filter(id => id !== scholar.name));
                                                                    } else {
                                                                        setValue('scholarIds', [...watchedScholarIds, scholar.name]);
                                                                    }
                                                                }}
                                                            >
                                                                <Checkbox
                                                                  className="mr-2"
                                                                  checked={watchedScholarIds.includes(scholar.name)}
                                                                />
                                                                {scholar.name}
                                                            </CommandItem>
                                                        ))}
                                                    </ScrollArea>
                                                </CommandGroup>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                )}
                            />
                            {errors.scholarIds && <p className="text-sm text-destructive">{errors.scholarIds.message}</p>}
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
                            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Assigning...</> : <><Save className="mr-2 h-4 w-4" /> Assign</>}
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
                                <Button variant="ghost" size="sm" onClick={() => setViewedAssignment(assignment)}>View Details</Button>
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
      
      <Dialog open={!!viewedAssignment} onOpenChange={(isOpen) => !isOpen && setViewedAssignment(null)}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>{viewedAssignment?.title}</DialogTitle>
                <DialogDescription>
                    Assignment for <span className="font-semibold">{viewedAssignment?.scholar}</span> - Due on {viewedAssignment && format(new Date(viewedAssignment.dueDate), 'PPP')}
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                {viewedAssignment?.scholarRemarks && (
                    <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2 text-sm"><MessageSquare className="h-4 w-4" /> Scholar's Remarks</h4>
                        <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">{viewedAssignment.scholarRemarks}</p>
                    </div>
                )}
                 {viewedAssignment?.scholarFileURL ? (
                    <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2 text-sm"><FileText className="h-4 w-4" /> Submitted File</h4>
                        <Button variant="outline" asChild>
                            <Link href={viewedAssignment.scholarFileURL} target="_blank" download>
                                Download Submission
                            </Link>
                        </Button>
                    </div>
                ): (
                     <div className="text-sm text-muted-foreground text-center py-4">
                        Scholar has not submitted a file yet.
                    </div>
                )}
            </div>
             <DialogFooter>
                <Button variant="secondary" onClick={() => setViewedAssignment(null)}>Close</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

    