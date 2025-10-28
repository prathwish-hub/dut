
'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { theses, users } from '@/lib/data';
import type { Thesis, User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { FileText, GraduationCap, User as UserIcon, BookOpen, Brain, Milestone, FolderKanban, Award } from 'lucide-react';
import Link from 'next/link';


function PlaceholderContent({ title, description }: { title: string, description: string }) {
    return (
        <div className="p-8 text-center text-muted-foreground">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-sm">{description}</p>
        </div>
    )
}


export default function VCScholarDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [scholar, setScholar] = useState<User | null>(null);
  const [thesis, setThesis] = useState<Thesis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (id) {
        // In a real app, you would fetch by user ID directly.
        const foundUser = users.find(u => u.id === id);
        if (foundUser) {
            setScholar(foundUser);
            // Then find the thesis associated with this scholar.
            const foundThesis = theses.find(t => t.scholar.name === foundUser.name);
            setThesis(foundThesis || null);
        }
    }
    setIsLoading(false);
  }, [id]);

   if (isLoading) {
    return <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-32" />
            </div>
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
    </div>;
  }

  if (!scholar) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Scholar not found</CardTitle>
            <CardDescription>
              Could not find details for the requested scholar with ID: {id}.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }
  
  const getStatusProgress = (status?: string) => {
    if (!status) return 0;
    const statusOrder = ['Submitted', 'With Guide', 'With Registrar', 'Examiners Assigned', 'Evaluation Pending', 'With VC', 'Approved'];
    const index = statusOrder.indexOf(status);
    if (index === -1) return 0;
    return ((index + 1) / statusOrder.length) * 100;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar className="h-20 w-20">
          <AvatarImage src={scholar.avatarUrl} alt={scholar.name} />
          <AvatarFallback>{scholar.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold">{scholar.name}</h1>
          <p className="text-muted-foreground">{scholar?.department || 'Department not specified'}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
            {scholar.status === 'Awarded' ? <Badge className="bg-yellow-400 text-black">Awarded</Badge> : <Badge variant={scholar.isVerified ? 'default' : 'secondary'}>{scholar.isVerified ? "Verified" : "Pending"}</Badge>}
        </div>
      </div>
      
      <Tabs defaultValue="thesis" className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-7">
          <TabsTrigger value="thesis">Thesis</TabsTrigger>
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="admission">Admission</TabsTrigger>
          <TabsTrigger value="coursework">Coursework</TabsTrigger>
          <TabsTrigger value="research">Research</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="thesis">
          {thesis ? (
            <Card>
                <CardHeader>
                    <CardTitle>Thesis Progress</CardTitle>
                    <CardDescription>{thesis.title}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Current Status</span>
                        <Badge>{thesis.status}</Badge>
                    </div>
                    <Progress value={getStatusProgress(thesis.status)} />
                    <Separator />
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="font-medium">Submission Date:</div>
                        <div>{new Date(thesis.submissionDate).toLocaleDateString()}</div>
                        <div className="font-medium">Plagiarism Score:</div>
                        <div>{thesis.plagiarismScore}%</div>
                         <div className="font-medium">Guide:</div>
                        <div>{thesis.guide.name}</div>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                        <h4 className="font-medium">Abstract</h4>
                        <p className="text-sm text-muted-foreground">{thesis.abstract}</p>
                    </div>
                     <Separator />
                    <div className="flex gap-2 pt-2">
                        <Button variant="outline" size="sm" asChild><Link href={`/dashboard/vc/theses/${thesis.id}`}><FileText className="mr-2 h-4 w-4" />View Full Thesis Details</Link></Button>
                    </div>
                </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <h3 className="text-lg font-semibold">No Thesis Submitted</h3>
                <p className="text-sm">This scholar has not submitted a thesis yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="personal">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><UserIcon /> Personal Details</CardTitle></CardHeader>
                <CardContent>
                    <PlaceholderContent title="Personal Information" description="Scholar's personal details like contact, address, and documents will appear here." />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="admission">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><GraduationCap /> Admission Details</CardTitle></CardHeader>
                <CardContent>
                     <PlaceholderContent title="Admission Information" description="Details about the scholar's admission, including fees and uploaded documents." />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="coursework">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen /> Coursework</CardTitle></CardHeader>
                <CardContent>
                    <PlaceholderContent title="Coursework Details" description="Scholar's subjects, marks, and result uploads will be displayed here." />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="research">
             <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Brain /> Research Works</CardTitle></CardHeader>
                <CardContent>
                    <PlaceholderContent title="Research Profile" description="Links to Google Scholar, ORCID, and other research profiles will be shown here." />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="milestones">
             <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Milestone /> Milestones</CardTitle></CardHeader>
                <CardContent>
                    <PlaceholderContent title="Milestone Progress" description="A timeline of the scholar's research milestones, approvals, and remarks." />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="assignments">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><FolderKanban /> Assignments</CardTitle></CardHeader>
                <CardContent>
                    <PlaceholderContent title="Assignments" description="Tasks and assignments from the guide to the scholar will be listed here." />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
