
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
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
import { User, Save, Loader2, BookOpen, BarChart, FileText, ShieldCheck, PlusCircle, Trash2, FileUp } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { departmentData } from '@/lib/data';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

const subjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  marksObtained: z.number().optional(),
  maxMarks: z.number().optional(),
  selected: z.boolean().default(false),
});

const otherSubjectSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Subject title cannot be empty'),
  marksObtained: z.number().optional(),
  maxMarks: z.number().optional(),
});

const courseworkSchema = z.object({
  trn: z.string().optional(),
  prn: z.string().optional(),
  degree: z.string().min(1, 'Degree is required'),
  department: z.string().min(1, 'Department is required'),
  courseworkYear: z.number().min(2000).max(new Date().getFullYear() + 5),
  semester: z.string().min(1, 'Semester is required'),
  domainSubject: z.string().min(1, 'Domain subject is required'),
  subjects: z.array(subjectSchema),
  otherSubjects: z.array(otherSubjectSchema).optional(),
  resultStatus: z.string().optional(),
  marksCard: z.any().optional(),
  domainCertificate: z.any().optional(),
  milestoneStatus: z.string().optional(),
  isVerified: z.boolean().default(false),
  remarks: z.string().optional(),
});

type CourseworkForm = z.infer<typeof courseworkSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const allSubjects = [
    { id: 'subj-01', title: 'Research Methodology' },
    { id: 'subj-02', title: 'Research and Publication Ethics' },
    { id: 'subj-03', title: 'Cognate Subject' },
];


export default function CourseworkPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<CourseworkForm>({
    resolver: zodResolver(courseworkSchema),
    defaultValues: {
      trn: 'TRN2024001',
      prn: 'PRN2024001',
      courseworkYear: new Date().getFullYear(),
      degree: 'Ph.D.',
      subjects: allSubjects.map(s => ({...s, selected: false, maxMarks: 100})),
      otherSubjects: [],
      milestoneStatus: 'Ongoing',
      isVerified: false
    },
  });
  
  const { fields: subjectFields, update } = useFieldArray({
    control,
    name: "subjects"
  });
  
  const { fields: otherSubjectFields, append, remove } = useFieldArray({
    control,
    name: "otherSubjects"
  });


  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);
    }
  }, [reset]);

  const watchedFields = watch();
  
  const courseworkCompleteness = useMemo(() => {
    const totalFields = 7 + (watchedFields.subjects?.filter(s => s.selected).length || 0) + (watchedFields.otherSubjects?.length || 0);
    const filledFields = Object.values(watchedFields).filter(value => {
      return value !== '' && value !== undefined && value !== null && value !== 0 && !Array.isArray(value);
    }).length;
     const filledSubjects = watchedFields.subjects?.filter(s => s.selected && s.marksObtained !== undefined).length || 0;
     const filledOtherSubjects = watchedFields.otherSubjects?.filter(s => s.title && s.marksObtained !== undefined).length || 0;

    return Math.round(((filledFields + filledSubjects + filledOtherSubjects) / totalFields) * 100);
  }, [watchedFields]);

  const onSubmit = (data: CourseworkForm) => {
    setIsSaving(true);
    console.log('Form data:', data);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your coursework details have been saved successfully.',
      });
    }, 1500);
  };
  
  const renderFileInput = (name: keyof CourseworkForm, label: string) => (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <div className="flex items-center gap-4">
        <Input id={name} type="file" className="flex-1" />
        <Button variant="ghost" size="icon" type="button">
          <FileUp className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>
       {errors[name] && <p className="text-sm text-destructive">{errors[name]?.message?.toString()}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Coursework Details</h1>
          <p className="text-muted-foreground">
            Manage your coursework, subjects, and results.
          </p>
        </div>
        <Button type="submit" disabled={isSaving} className="fixed bottom-8 right-8 z-10 shadow-lg rounded-full w-32 h-12">
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" /> Save
            </>
          )}
        </Button>
      </div>

      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen /> Scholar Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             <div className="space-y-2">
                <Label htmlFor="trn">Temporary Registration No. (TRN)</Label>
                <Controller name="trn" control={control} render={({ field }) => <Input id="trn" {...field} readOnly className="bg-muted"/>} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="prn">Permanent Registration No. (PRN)</Label>
                <Controller name="prn" control={control} render={({ field }) => <Input id="prn" {...field} readOnly className="bg-muted"/>} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="degree">Degree / Program</Label>
                <Controller name="degree" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Degree" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Ph.D.">Ph.D.</SelectItem>
                            <SelectItem value="M.Phil.">M.Phil.</SelectItem>
                            <SelectItem value="M.Tech. by Research">M.Tech. by Research</SelectItem>
                        </SelectContent>
                    </Select>
                )} />
                {errors.degree && <p className="text-sm text-destructive">{errors.degree.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Controller name="department" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                      <SelectContent>
                          {departmentData.map(dept => <SelectItem key={dept.name} value={dept.name}>{dept.name}</SelectItem>)}
                      </SelectContent>
                  </Select>
              )} />
              {errors.department && <p className="text-sm text-destructive">{errors.department.message}</p>}
            </div>
             <div className="space-y-2">
                <Label htmlFor="courseworkYear">Coursework Year</Label>
                <Controller name="courseworkYear" control={control} render={({ field }) => <Input id="courseworkYear" type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} />} />
                {errors.courseworkYear && <p className="text-sm text-destructive">{errors.courseworkYear.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="semester">Semester / Phase</Label>
                <Controller name="semester" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Semester" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="I">I</SelectItem>
                            <SelectItem value="II">II</SelectItem>
                            <SelectItem value="Final">Final</SelectItem>
                        </SelectContent>
                    </Select>
                )} />
                {errors.semester && <p className="text-sm text-destructive">{errors.semester.message}</p>}
            </div>
            <div className="space-y-2 md:col-span-2 lg:col-span-3">
                <Label htmlFor="domainSubject">Domain Subject Opted</Label>
                <Controller name="domainSubject" control={control} render={({ field }) => <Input id="domainSubject" {...field} placeholder="e.g., AI in Education, Polymer Chemistry"/>} />
                {errors.domainSubject && <p className="text-sm text-destructive">{errors.domainSubject.message}</p>}
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
      <motion.div {...sectionAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart /> Subject Selection & Marks
            </CardTitle>
            <CardDescription>Select your subjects and enter the marks obtained.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Card className="p-4">
                    <h4 className="font-semibold mb-2">Select Subjects</h4>
                    {subjectFields.map((field, index) => (
                      <Controller
                          key={field.id}
                          control={control}
                          name={`subjects.${index}.selected`}
                          render={({ field: controllerField }) => (
                              <div className="flex items-center space-x-2 py-1">
                                  <Checkbox
                                      id={`subjects.${index}`}
                                      checked={controllerField.value}
                                      onCheckedChange={controllerField.onChange}
                                  />
                                  <Label htmlFor={`subjects.${index}`} className="font-normal">{field.title}</Label>
                              </div>
                          )}
                      />
                  ))}
                </Card>
                 
                <Card className="p-4">
                  <h4 className="font-semibold mb-2">Other Subjects</h4>
                  <div className='space-y-4'>
                  {otherSubjectFields.map((field, index) => (
                    <div key={field.id} className="flex items-end gap-2">
                      <div className="flex-grow space-y-2">
                        <Label htmlFor={`otherSubjects.${index}.title`} className="sr-only">Subject Title</Label>
                        <Controller
                          name={`otherSubjects.${index}.title`}
                          control={control}
                          render={({ field: controllerField }) => (
                            <Input {...controllerField} placeholder="Enter subject title" />
                          )}
                        />
                      </div>
                      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => append({ id: `other-${Date.now()}`, title: ''})}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Other Subject
                  </Button>
                  </div>
                </Card>
              </div>
              <div className="space-y-4">
                {subjectFields.map((field, index) => (
                    watchedFields.subjects[index]?.selected && (
                       <div key={field.id} className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                           <div className="col-span-2">
                                <p className="font-semibold">{field.title}</p>
                           </div>
                           <div className="space-y-2">
                            <Label htmlFor={`subjects.${index}.marksObtained`}>Marks Obtained</Label>
                            <Controller
                                name={`subjects.${index}.marksObtained`}
                                control={control}
                                render={({ field: controllerField }) => (
                                    <Input
                                        id={`subjects.${index}.marksObtained`}
                                        type="number"
                                        placeholder="e.g., 85"
                                        {...controllerField}
                                        onChange={e => controllerField.onChange(parseInt(e.target.value, 10))}
                                    />
                                )}
                            />
                           </div>
                           <div className="space-y-2">
                             <Label htmlFor={`subjects.${index}.maxMarks`}>Max Marks</Label>
                             <Controller
                                name={`subjects.${index}.maxMarks`}
                                control={control}
                                render={({ field: controllerField }) => (
                                    <Input
                                        id={`subjects.${index}.maxMarks`}
                                        type="number"
                                        placeholder="e.g., 100"
                                        {...controllerField}
                                        onChange={e => controllerField.onChange(parseInt(e.target.value, 10))}
                                    />
                                )}
                            />
                           </div>
                       </div>
                    )
                ))}
                
                {otherSubjectFields.map((field, index) => (
                     <div key={field.id} className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                         <div className="col-span-2">
                              <p className="font-semibold">{watchedFields.otherSubjects?.[index]?.title || 'New Subject'}</p>
                         </div>
                         <div className="space-y-2">
                          <Label htmlFor={`otherSubjects.${index}.marksObtained`}>Marks Obtained</Label>
                          <Controller
                              name={`otherSubjects.${index}.marksObtained`}
                              control={control}
                              render={({ field: controllerField }) => (
                                  <Input
                                      id={`otherSubjects.${index}.marksObtained`}
                                      type="number"
                                      placeholder="e.g., 85"
                                      {...controllerField}
                                      onChange={e => controllerField.onChange(parseInt(e.target.value, 10))}
                                  />
                              )}
                          />
                         </div>
                         <div className="space-y-2">
                           <Label htmlFor={`otherSubjects.${index}.maxMarks`}>Max Marks</Label>
                           <Controller
                              name={`otherSubjects.${index}.maxMarks`}
                              control={control}
                              render={({ field: controllerField }) => (
                                  <Input
                                      id={`otherSubjects.${index}.maxMarks`}
                                      type="number"
                                      placeholder="e.g., 100"
                                      {...controllerField}
                                      onChange={e => controllerField.onChange(parseInt(e.target.value, 10) || 100)}
                                  />
                              )}
                          />
                         </div>
                     </div>
                  ))}

              </div>
            </div>
             <Separator />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                {renderFileInput('marksCard', 'Upload Consolidated Marks Card (PDF)')}
                <div className="space-y-2">
                    <Label htmlFor="resultStatus">Result Status</Label>
                    <Controller name="resultStatus" control={control} render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Passed">Passed</SelectItem>
                                <SelectItem value="Failed">Failed</SelectItem>
                                <SelectItem value="Awaiting">Awaiting</SelectItem>
                            </SelectContent>
                        </Select>
                    )} />
                </div>
                {renderFileInput('domainCertificate', 'Upload Domain Course Certificate (Optional)')}
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
      <motion.div {...sectionAnimation} transition={{ delay: 0.2 }}>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShieldCheck /> Progress & Verification
                </CardTitle>
                <CardDescription>
                    Track your coursework completion and verification status.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                  <Label>Coursework Completion</Label>
                  <Progress value={courseworkCompleteness} className="w-full mt-2" />
                  <p className="text-sm text-muted-foreground mt-2 text-center">{courseworkCompleteness}% complete</p>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="milestoneStatus">Milestone Status</Label>
                        <Controller name="milestoneStatus" control={control} render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value} disabled>
                                <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Ongoing">Ongoing</SelectItem>
                                    <SelectItem value="Completed">Completed</SelectItem>
                                    <SelectItem value="Verified">Verified</SelectItem>
                                </SelectContent>
                            </Select>
                        )} />
                    </div>
                     <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-1">
                            <Label htmlFor="isVerified">Coursework Verified by Guide</Label>
                        </div>
                        <Controller
                            name="isVerified"
                            control={control}
                            render={({ field }) => (
                                <Switch
                                id="isVerified"
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled // Scholars cannot change this
                                aria-readonly
                                />
                            )}
                        />
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="remarks">Remarks from Guide/Admin</Label>
                    <Controller name="remarks" control={control} render={({ field }) => <Textarea id="remarks" {...field} readOnly className="bg-muted" placeholder="No remarks yet."/>} />
                </div>
            </CardContent>
        </Card>
       </motion.div>
    </form>
  );
}
