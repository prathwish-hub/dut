'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { theses as allTheses } from '@/lib/data';
import type { Thesis } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, Check, RefreshCw, X } from 'lucide-react';

export default function EvaluationPage() {
  const params = useParams();
  const id = params?.id as string;

  const [thesis, setThesis] = useState<Thesis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [technicalMerit, setTechnicalMerit] = useState(5);
  const [originality, setOriginality] = useState(5);
  const [clarity, setClarity] = useState(5);

  const { toast } = useToast();

  useEffect(() => {
    if (id) {
      const foundThesis = allTheses.find((t) => t.id === id);
      setThesis(foundThesis || null);
    }
    setIsLoading(false);
  }, [id]);

  const handleSubmitEvaluation = () => {
    toast({
        title: 'Evaluation Submitted',
        description: `Your evaluation for "${thesis?.title}" has been recorded.`
    })
  }

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
           <Skeleton className="h-[250px] w-full" />
        </div>
         <div className="md:col-span-2">
           <Skeleton className="h-[600px] w-full" />
        </div>
      </div>
    );
  }

  if (!thesis) {
    return <Card><CardContent className="p-6">Thesis not found.</CardContent></Card>;
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Thesis Details</CardTitle>
            <CardDescription>{thesis.title}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p><strong>Scholar:</strong> {thesis.scholar.name}</p>
            <p><strong>Guide:</strong> {thesis.guide.name}</p>
            <p><strong>Department:</strong> {thesis.department}</p>
            <p><strong>Plagiarism Score:</strong> {thesis.plagiarismScore}%</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline"><Download className="mr-2 h-4 w-4"/> View Thesis PDF</Button>
          </CardFooter>
        </Card>
      </div>
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Evaluation Form</CardTitle>
            <CardDescription>Rate the thesis on the following criteria.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <Label>Technical Merit: <span className="font-bold">{technicalMerit}</span>/10</Label>
              <Slider defaultValue={[technicalMerit]} onValueChange={(value) => setTechnicalMerit(value[0])} max={10} step={1} />
            </div>
             <div className="space-y-4">
              <Label>Originality: <span className="font-bold">{originality}</span>/10</Label>
              <Slider defaultValue={[originality]} onValueChange={(value) => setOriginality(value[0])} max={10} step={1} />
            </div>
             <div className="space-y-4">
              <Label>Clarity of Presentation: <span className="font-bold">{clarity}</span>/10</Label>
              <Slider defaultValue={[clarity]} onValueChange={(value) => setClarity(value[0])} max={10} step={1} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="comments">Overall Comments</Label>
                <Textarea id="comments" rows={5} placeholder="Provide your detailed feedback here..."/>
            </div>
            <div className="space-y-2">
                <Label htmlFor="recommendation">Final Recommendation</Label>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a recommendation" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="approve"><Check className="inline-block mr-2 h-4 w-4 text-green-500" />Approve</SelectItem>
                        <SelectItem value="revise"><RefreshCw className="inline-block mr-2 h-4 w-4 text-yellow-500" />Revise</SelectItem>
                        <SelectItem value="reject"><X className="inline-block mr-2 h-4 w-4 text-red-500" />Reject</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSubmitEvaluation}>Submit Evaluation</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
