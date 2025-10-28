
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
import { User, Save, Loader2, Lightbulb, Brain, FileUp, PlusCircle, Trash2, BookText, Wand2, FileText } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Switch } from '@/components/ui/switch';

const ideaNoteSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required.'),
  category: z.string().min(1, 'Category is required.'),
  summary: z.string().min(1, 'Summary is required.'),
  keywords: z.array(z.object({ value: z.string() })).optional(),
  references: z.string().optional(),
  status: z.string().default('Draft'),
  attachments: z.any().optional(),
  visibility: z.boolean().default(false), // false = private, true = shared
});

type IdeaNoteForm = z.infer<typeof ideaNoteSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const domains = [
    "AI & Machine Learning",
    "Physics",
    "Chemistry",
    "Life Sciences",
    "Management",
    "Humanities",
    "Arts",
    "Engineering",
    "Medicine",
    "Other"
];

export default function IdeasNotesPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [ideas, setIdeas] = useState<IdeaNoteForm[]>([]);
  
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<IdeaNoteForm>({
    resolver: zodResolver(ideaNoteSchema),
    defaultValues: {
      title: '',
      category: '',
      summary: '',
      keywords: [],
      status: 'Draft',
      visibility: false,
    },
  });
  
  const { fields: keywordFields, append: appendKeyword, remove: removeKeyword } = useFieldArray({
      control,
      name: "keywords"
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const onSubmit = (data: IdeaNoteForm) => {
    setIsSaving(true);
    console.log('New Idea/Note Data:', data);
    
    const newIdea = { ...data, id: `idea-${Date.now()}`};
    setIdeas(prev => [...prev, newIdea]);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your idea has been saved successfully.',
      });
      reset();
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Lightbulb /> Ideas &amp; Notes
          </h1>
          <p className="text-muted-foreground">
            Capture your innovative thoughts, ongoing research ideas, and important notes.
          </p>
        </div>
        <Button type="submit" disabled={isSaving} className="fixed bottom-8 right-8 z-10 shadow-lg rounded-full w-40 h-12">
          {isSaving ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
          ) : (
            <><Save className="mr-2 h-4 w-4" /> Save New Idea</>
          )}
        </Button>
      </div>

      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle>Add a New Idea or Note</CardTitle>
            <CardDescription>Fill in the details below to record a new research idea.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Idea / Project Title</Label>
                <Controller name="title" control={control} render={({ field }) => <Input id="title" {...field} />} />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category / Domain</Label>
                <Controller name="category" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue placeholder="Select a domain" /></SelectTrigger>
                    <SelectContent>
                      {domains.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )} />
                {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="summary">Summary / Description</Label>
              <Controller name="summary" control={control} render={({ field }) => <Textarea id="summary" rows={5} {...field} />} />
              {errors.summary && <p className="text-sm text-destructive">{errors.summary.message}</p>}
            </div>
            
            <div className="space-y-2">
              <Label>Keywords</Label>
               <div className="flex flex-wrap gap-2">
                {keywordFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-1 bg-muted p-1 rounded-md">
                        <Controller name={`keywords.${index}.value`} control={control} render={({ field: controllerField }) => <Input {...controllerField} className="h-8 border-none bg-transparent focus-visible:ring-0" />} />
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeKeyword(index)} className="h-6 w-6"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                ))}
               </div>
               <Button type="button" variant="outline" size="sm" onClick={() => appendKeyword({ value: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Keyword
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Controller name="status" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Under Review">Under Review</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                )} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-1">
                      <Label htmlFor="visibility">Share with Guide</Label>
                      <p className="text-xs text-muted-foreground">
                        {watch('visibility') ? "This note will be visible to your guide." : "This note is private."}
                      </p>
                  </div>
                  <Controller
                      name="visibility"
                      control={control}
                      render={({ field }) => (
                          <Switch
                          id="visibility"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          />
                      )}
                  />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
       <motion.div {...sectionAnimation} transition={{delay: 0.1}}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Brain /> AI Research Assistant</CardTitle>
            <CardDescription>Use AI to enhance your research ideas.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
             <Button variant="outline" size="sm"><Wand2 className="mr-2 h-4 w-4" /> Generate Related Keywords</Button>
             <Button variant="outline" size="sm"><BookText className="mr-2 h-4 w-4" /> Suggest Journals/Conferences</Button>
             <Button variant="outline" size="sm"><FileText className="mr-2 h-4 w-4" /> Summarize Idea</Button>
          </CardContent>
        </Card>
      </motion.div>
    </form>
  );
}

    