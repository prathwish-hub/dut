'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FileUp, Loader2 } from 'lucide-react';
import { departmentData, users } from '@/lib/data';

export default function SubmitThesisPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    // Simulate submission delay
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: 'Thesis Submitted Successfully!',
        description: 'Your thesis has been sent to your guide for review.',
      });
      // Here you would typically redirect or clear the form
    }, 2000);
  };

  const guideUsers = users.filter(user => user.role === 'Guide');
  const departmentOptions = departmentData.map(d => d.name);

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold tracking-tight">Submit Thesis</h1>
        <p className="text-muted-foreground">
          Fill out the form below to submit your thesis for review.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Thesis Details</CardTitle>
            <CardDescription>Provide all the necessary information about your research work.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Thesis Title</Label>
              <Input id="title" placeholder="Enter the full title of your thesis" required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select required>
                        <SelectTrigger>
                            <SelectValue placeholder="Select your department" />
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
                 <div className="space-y-2">
                    <Label htmlFor="guide">Guide</Label>
                    <Select required>
                        <SelectTrigger>
                            <SelectValue placeholder="Select your guide" />
                        </SelectTrigger>
                        <SelectContent>
                            {guideUsers.map((guide) => (
                            <SelectItem key={guide.id} value={guide.id}>
                                {guide.name}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="abstract">Abstract</Label>
              <Textarea id="abstract" placeholder="Provide a brief summary of your thesis (200-300 words)" rows={6} required />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="keywords">Keywords</Label>
              <Input id="keywords" placeholder="e.g., Artificial Intelligence, Machine Learning, Agriculture" required />
              <p className="text-xs text-muted-foreground">Enter comma-separated keywords.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="thesisURL">Upload Thesis Document (PDF)</Label>
              <Input id="thesisURL" name="thesisURL" type="file" accept=".pdf" required />
              <p className="text-xs text-muted-foreground">Max file size: 10MB.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plagiarismReportURL">Upload Plagiarism Report (PDF)</Label>
              <Input id="plagiarismReportURL" name="plagiarismReportURL" type="file" accept=".pdf" required />
              <p className="text-xs text-muted-foreground">Please upload the official plagiarism check report.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <FileUp className="mr-2 h-4 w-4" />
                  Submit for Review
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
