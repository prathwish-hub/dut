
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
import { useToast } from '@/hooks/use-toast';
import { User, Save, Loader2, FileUp, Briefcase, GraduationCap, Book, Link as LinkIcon, Building } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { users, departmentData } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

const guidePersonalSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  designation: z.string().min(1, 'Designation is required'),
  department: z.string().min(1, 'Department is required'),
  faculty: z.string().optional(),
  officeContact: z.string().optional(),
  email: z.string().email(),
  profilePhoto: z.any().optional(),
  
  highestQualification: z.string().optional(),
  university: z.string().optional(),
  teachingExperience: z.number().optional(),
  researchExperience: z.number().optional(),
  
  googleScholarId: z.string().url().optional().or(z.literal('')),
  scopusAuthorId: z.string().optional(),
  orcidId: z.string().regex(/(\d{4}-){3}\d{4}/, "Invalid ORCID format").optional().or(z.literal('')),
  researchGateId: z.string().optional(),
  ieeeXploreId: z.string().optional(),
  academiaEduId: z.string().optional(),
  publonsId: z.string().optional(),
  linkedInProfile: z.string().url().optional().or(z.literal('')),
  personalWebsite: z.string().url().optional().or(z.literal('')),
  
  academicCv: z.any().optional(),
  publicationsList: z.any().optional(),
  citationReport: z.any().optional(),
});

type GuidePersonalForm = z.infer<typeof guidePersonalSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.1 },
};

export default function GuidePersonalPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<GuidePersonalForm>({
    resolver: zodResolver(guidePersonalSchema),
    defaultValues: {
        fullName: '',
        email: '',
    },
  });

  useEffect(() => {
    if (isClient) {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setCurrentUser(user);
          reset({
              fullName: user.name,
              email: user.email,
          })
        }
    }
  }, [reset, isClient]);

  const watchedFields = watch();
  const profileCompleteness = useMemo(() => {
    const totalFields = Object.keys(guidePersonalSchema.shape).length - 5; // Adjust for optional fields
    const filledFields = Object.values(watchedFields).filter(
      (value) => value !== '' && value !== undefined && value !== null && value !== 0
    ).length;
    return Math.round((filledFields / totalFields) * 100);
  }, [watchedFields]);

  const onSubmit = (data: GuidePersonalForm) => {
    setIsSaving(true);
    console.log('Guide Personal Data:', data);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your details have been saved successfully.',
      });
    }, 1500);
  };
  
  const renderFileInput = (name: keyof GuidePersonalForm, label: string) => (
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
  
  const renderProfileInput = (name: keyof GuidePersonalForm, label: string, icon: React.ReactNode, placeholder: string) => (
     <div className="space-y-2">
        <Label htmlFor={name} className="flex items-center gap-2">
            {icon} {label}
        </Label>
        <Controller name={name} control={control} render={({ field }) => <Input id={name} placeholder={placeholder} {...field} />} />
        {errors[name] && <p className="text-sm text-destructive">{errors[name]?.message?.toString()}</p>}
    </div>
  );
  
  if (!isClient) {
      return (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <Skeleton className="h-10 w-64" />
                <Skeleton className="h-4 w-96 mt-2" />
              </div>
              <Skeleton className="h-12 w-36 rounded-full" />
            </div>
             <Skeleton className="h-32 w-full" />
             <Skeleton className="h-64 w-full" />
             <Skeleton className="h-48 w-full" />
             <Skeleton className="h-72 w-full" />
             <Skeleton className="h-48 w-full" />
          </div>
      );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Personal Details</h1>
          <p className="text-muted-foreground">Manage your personal, academic, and research profile.</p>
        </div>
        <Button type="submit" disabled={isSaving} className="fixed bottom-8 right-8 z-10 shadow-lg rounded-full w-36 h-12">
          {isSaving ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
          ) : (
            <><Save className="mr-2 h-4 w-4" /> Save Details</>
          )}
        </Button>
      </div>
      
       <motion.div {...sectionAnimation} transition={{delay: 0}}>
        <Card>
          <CardHeader>
            <CardTitle>Profile Completeness</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={profileCompleteness} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2 text-center">{profileCompleteness}% complete</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User /> Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Controller name="fullName" control={control} render={({ field }) => <Input id="fullName" {...field} />} />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Controller name="designation" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select Designation" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professor">Professor</SelectItem>
                    <SelectItem value="Associate Professor">Associate Professor</SelectItem>
                    <SelectItem value="Assistant Professor">Assistant Professor</SelectItem>
                    <SelectItem value="Lecturer">Lecturer</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )} />
              {errors.designation && <p className="text-sm text-destructive">{errors.designation.message}</p>}
            </div>
             <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Controller name="department" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                  <SelectContent>
                    {departmentData.map(d => <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
              {errors.department && <p className="text-sm text-destructive">{errors.department.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="faculty">Faculty / School</Label>
              <Controller name="faculty" control={control} render={({ field }) => <Input id="faculty" {...field} />} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="officeContact">Office Contact Number</Label>
              <Controller name="officeContact" control={control} render={({ field }) => <Input id="officeContact" {...field} />} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Controller name="email" control={control} render={({ field }) => <Input id="email" {...field} disabled />} />
            </div>
            {renderFileInput('profilePhoto', 'Profile Photo')}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><GraduationCap /> Academic Information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="highestQualification">Highest Qualification</Label>
              <Controller name="highestQualification" control={control} render={({ field }) => <Input id="highestQualification" {...field} />} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="university">University / Institute</Label>
              <Controller name="university" control={control} render={({ field }) => <Input id="university" {...field} />} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="teachingExperience">Total Teaching Experience (Years)</Label>
              <Controller name="teachingExperience" control={control} render={({ field }) => <Input id="teachingExperience" type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} />} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="researchExperience">Research Experience (Years)</Label>
              <Controller name="researchExperience" control={control} render={({ field }) => <Input id="researchExperience" type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} />} />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Briefcase /> Research Identity</CardTitle>
            <CardDescription>Link your global research accounts.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderProfileInput('googleScholarId', 'Google Scholar ID', <GraduationCap className="w-4 h-4"/>, 'e.g., scholar.google.com/citations?user=xyz')}
            {renderProfileInput('scopusAuthorId', 'Scopus Author ID', <Book className="w-4 h-4"/>, 'Enter your Scopus ID')}
            {renderProfileInput('orcidId', 'ORCID ID', <Briefcase className="w-4 h-4"/>, 'e.g., 0000-0000-0000-0000')}
            {renderProfileInput('ieeeXploreId', 'IEEE Xplore ID', <Building className="w-4 h-4"/>, 'Enter your IEEE ID')}
            {renderProfileInput('researchGateId', 'ResearchGate ID', <LinkIcon className="w-4 h-4"/>, 'Enter your ResearchGate profile name')}
            {renderProfileInput('academiaEduId', 'Academia.edu ID', <Book className="w-4 h-4"/>, 'Enter your Academia.edu profile name')}
            {renderProfileInput('publonsId', 'Publons / WoS ID', <GraduationCap className="w-4 h-4"/>, 'Enter your Publons ID')}
            {renderProfileInput('linkedInProfile', 'LinkedIn Profile', <Briefcase className="w-4 h-4"/>, 'https://linkedin.com/in/your-profile')}
            {renderProfileInput('personalWebsite', 'Personal Research Website', <LinkIcon className="w-4 h-4"/>, 'https://your.website.com')}
          </CardContent>
        </Card>
       </motion.div>

       <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileUp /> Supporting Documents</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {renderFileInput('academicCv', 'Academic CV (PDF)')}
             {renderFileInput('publicationsList', 'List of Publications (Excel/PDF)')}
             {renderFileInput('citationReport', 'Citation Summary Report (Optional)')}
          </CardContent>
        </Card>
       </motion.div>
    </form>
  );
}
