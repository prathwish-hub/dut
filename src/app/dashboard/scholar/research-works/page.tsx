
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
import { useToast } from '@/hooks/use-toast';
import { User, Save, Loader2, Link as LinkIcon, FileUp, Book, GraduationCap, Building, Link2, Briefcase } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Progress } from '@/components/ui/progress';

const researchIdentitySchema = z.object({
  googleScholarId: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  scopusAuthorId: z.string().optional(),
  orcidId: z.string().regex(/(\d{4}-){3}\d{4}/, "Invalid ORCID format").optional().or(z.literal('')),
  ieeeXploreId: z.string().optional(),
  researchGateId: z.string().optional(),
  academiaEduId: z.string().optional(),
  publonsId: z.string().optional(),
  linkedInProfile: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  personalWebsite: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  academicCv: z.any().optional(),
  publicationsList: z.any().optional(),
  citationReport: z.any().optional(),
});

type ResearchIdentityForm = z.infer<typeof researchIdentitySchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function ResearchWorksPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<ResearchIdentityForm>({
    resolver: zodResolver(researchIdentitySchema),
    defaultValues: {
        googleScholarId: '',
        scopusAuthorId: '',
        orcidId: '',
        ieeeXploreId: '',
        researchGateId: '',
        academiaEduId: '',
        publonsId: '',
        linkedInProfile: '',
        personalWebsite: ''
    },
  });
  
   useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
      // In a real app, you'd fetch saved data from Firestore here and reset the form.
    }
  }, [reset]);


  const watchedFields = watch();
  const profileCompleteness = useMemo(() => {
    const totalFields = Object.keys(researchIdentitySchema.shape).length;
    const filledFields = Object.values(watchedFields).filter(value => {
        return value !== '' && value !== undefined && value !== null;
    }).length;
    return Math.round((filledFields / totalFields) * 100);
  }, [watchedFields]);

  const onSubmit = (data: ResearchIdentityForm) => {
    setIsSaving(true);
    console.log('Research Identity Data:', data);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your research identity has been saved successfully.',
      });
    }, 1500);
  };
  
  const renderFileInput = (name: keyof ResearchIdentityForm, label: string) => (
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

  const renderProfileInput = (name: keyof ResearchIdentityForm, label: string, icon: React.ReactNode, placeholder: string) => (
     <div className="space-y-2">
        <Label htmlFor={name} className="flex items-center gap-2">
            {icon} {label}
        </Label>
        <Controller name={name} control={control} render={({ field }) => <Input id={name} placeholder={placeholder} {...field} />} />
        {errors[name] && <p className="text-sm text-destructive">{errors[name]?.message?.toString()}</p>}
    </div>
  );


  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
       <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Research Works & Ideas</h1>
          <p className="text-muted-foreground">
            Manage your research profiles, publications, and ideas.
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
            <CardTitle>Research Profile Completeness</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={profileCompleteness} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2 text-center">{profileCompleteness}% complete</p>
          </CardContent>
        </Card>
      </motion.div>
      
       <motion.div {...sectionAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User /> Research Identity
            </CardTitle>
            <CardDescription>Link your global research accounts to build your professional identity.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderProfileInput('googleScholarId', 'Google Scholar ID', <GraduationCap className="w-4 h-4"/>, 'e.g., scholar.google.com/citations?user=xyz')}
            {renderProfileInput('scopusAuthorId', 'Scopus Author ID', <Book className="w-4 h-4"/>, 'Enter your Scopus ID')}
            {renderProfileInput('orcidId', 'ORCID ID', <Briefcase className="w-4 h-4"/>, 'e.g., 0000-0000-0000-0000')}
            {renderProfileInput('ieeeXploreId', 'IEEE Xplore ID', <Building className="w-4 h-4"/>, 'Enter your IEEE ID')}
            {renderProfileInput('researchGateId', 'ResearchGate ID', <Link2 className="w-4 h-4"/>, 'Enter your ResearchGate profile name')}
            {renderProfileInput('academiaEduId', 'Academia.edu ID', <Book className="w-4 h-4"/>, 'Enter your Academia.edu profile name')}
            {renderProfileInput('publonsId', 'Publons / WoS ID', <GraduationCap className="w-4 h-4"/>, 'Enter your Publons ID')}
            {renderProfileInput('linkedInProfile', 'LinkedIn Profile', <Briefcase className="w-4 h-4"/>, 'https://linkedin.com/in/your-profile')}
            {renderProfileInput('personalWebsite', 'Personal Research Website', <LinkIcon className="w-4 h-4"/>, 'https://your.website.com')}
          </CardContent>
        </Card>
      </motion.div>

       <motion.div {...sectionAnimation} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp /> Supporting Documents
            </CardTitle>
            <CardDescription>Upload your CV and other relevant research documents.</CardDescription>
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

