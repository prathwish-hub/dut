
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
import { User, Mail, Phone, Home, FileUp, Save, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';

const personalDetailsSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  gender: z.string().min(1, 'Gender is required'),
  dob: z.date({ required_error: "Date of birth is required." }),
  nationality: z.string().min(1, 'Nationality is required'),
  category: z.string().min(1, 'Category is required'),
  aadhaar: z.string().min(12, 'Aadhaar must be 12 digits').max(12, 'Aadhaar must be 12 digits').regex(/^\d+$/, 'Aadhaar must only contain digits'),
  permanentAddress: z.string().min(1, 'Permanent address is required'),
  communicationAddress: z.string().min(1, 'Communication address is required'),
  email: z.string().email(),
  mobile: z.string().regex(/^(\+91)?[6789]\d{9}$/, 'Invalid Indian mobile number'),
  alternateContact: z.string().optional(),
  guardianName: z.string().min(1, 'Guardian name is required'),
  guardianRelationship: z.string().min(1, 'Relationship is required'),
  guardianContact: z.string().regex(/^(\+91)?[6789]\d{9}$/, 'Invalid mobile number'),
  guardianOccupation: z.string().optional(),
  profilePhoto: z.any().optional(),
  aadhaarCard: z.any().optional(),
  signature: z.any().optional(),
  casteCertificate: z.any().optional(),
  residentialProof: z.any().optional(),
});

type PersonalDetailsForm = z.infer<typeof personalDetailsSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function PersonalDetailsPage() {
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
    formState: { errors },
    reset,
  } = useForm<PersonalDetailsForm>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: {
      fullName: '',
      gender: '',
      nationality: 'Indian',
      category: '',
      aadhaar: '',
      permanentAddress: '',
      communicationAddress: '',
      email: '',
      mobile: '',
      alternateContact: '',
      guardianName: '',
      guardianRelationship: '',
      guardianContact: '',
      guardianOccupation: '',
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
          email: user.email || `${user.name.toLowerCase().replace(' ', '.')}@davangere.edu`,
        });
      }
    }
  }, [reset, isClient]);

  const watchedFields = watch();
  const profileCompleteness = useMemo(() => {
    const totalFields = Object.keys(personalDetailsSchema.shape).length - 5; // excluding optional fields
    const filledFields = Object.entries(watchedFields).filter(([key, value]) => {
        const isOptional = personalDetailsSchema.shape[key as keyof typeof personalDetailsSchema.shape].isOptional();
        return !isOptional && (value !== '' && value !== undefined && value !== null);
    }).length;
    return Math.round((filledFields / totalFields) * 100);
  }, [watchedFields]);

  const onSubmit = (data: PersonalDetailsForm) => {
    setIsSaving(true);
    console.log('Form data:', data);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your personal details have been saved successfully.',
      });
    }, 1500);
  };

  const renderFileInput = (name: keyof PersonalDetailsForm, label: string) => (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <div className="flex items-center gap-4">
        <Input id={name} type="file" className="flex-1" />
        <Button variant="ghost" size="icon">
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
          <h1 className="text-3xl font-bold tracking-tight">Personal Details</h1>
          <p className="text-muted-foreground">
            Manage your personal information and documents.
          </p>
        </div>
        {isClient && (
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> Save Changes
              </>
            )}
          </Button>
        )}
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Profile Completeness</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={profileCompleteness} className="w-full" />
           <p className="text-sm text-muted-foreground mt-2 text-center">{profileCompleteness}% complete</p>
        </CardContent>
      </Card>

      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User /> Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Controller
                name="fullName"
                control={control}
                render={({ field }) => <Input id="fullName" placeholder="Enter your full name" {...field} />}
              />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.gender && <p className="text-sm text-destructive">{errors.gender.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Controller
                    name="dob"
                    control={control}
                    render={({ field }) => (
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className="w-full justify-start text-left font-normal"
                                >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    )}
                />
                 {errors.dob && <p className="text-sm text-destructive">{errors.dob.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="nationality">Nationality</Label>
              <Controller
                name="nationality"
                control={control}
                render={({ field }) => <Input id="nationality" placeholder="e.g., Indian" {...field} />}
              />
              {errors.nationality && <p className="text-sm text-destructive">{errors.nationality.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                   <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gm">GM</SelectItem>
                      <SelectItem value="sc">SC</SelectItem>
                      <SelectItem value="st">ST</SelectItem>
                      <SelectItem value="obc">OBC</SelectItem>
                      <SelectItem value="ews">EWS</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
            </div>
             <div className="space-y-2">
              <Label htmlFor="aadhaar">Aadhaar Number</Label>
              <Controller
                name="aadhaar"
                control={control}
                render={({ field }) => <Input id="aadhaar" placeholder="Enter 12-digit number" {...field} />}
              />
              {errors.aadhaar && <p className="text-sm text-destructive">{errors.aadhaar.message}</p>}
            </div>
          </CardContent>
        </Card>
      </motion.div>

       <motion.div {...sectionAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone /> Contact Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="permanentAddress">Permanent Address</Label>
               <Controller
                name="permanentAddress"
                control={control}
                render={({ field }) => <Textarea id="permanentAddress" placeholder="Enter your permanent address" rows={3} {...field} />}
              />
              {errors.permanentAddress && <p className="text-sm text-destructive">{errors.permanentAddress.message}</p>}
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="communicationAddress">Communication Address</Label>
              <Controller
                name="communicationAddress"
                control={control}
                render={({ field }) => <Textarea id="communicationAddress" placeholder="Enter your communication address" rows={3} {...field} />}
              />
              {errors.communicationAddress && <p className="text-sm text-destructive">{errors.communicationAddress.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Controller
                name="email"
                control={control}
                render={({ field }) => <Input id="email" type="email" placeholder="your.email@example.com" {...field} disabled />}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile Number</Label>
              <Controller
                name="mobile"
                control={control}
                render={({ field }) => <Input id="mobile" placeholder="+91 XXXXXXXXXX" {...field} />}
              />
              {errors.mobile && <p className="text-sm text-destructive">{errors.mobile.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="alternateContact">Alternate Contact</Label>
              <Controller
                name="alternateContact"
                control={control}
                render={({ field }) => <Input id="alternateContact" placeholder="Optional" {...field} />}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

       <motion.div {...sectionAnimation} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home /> Family / Guardian Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="guardianName">Guardian/Parent Name</Label>
              <Controller name="guardianName" control={control} render={({ field }) => <Input id="guardianName" {...field} />} />
              {errors.guardianName && <p className="text-sm text-destructive">{errors.guardianName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="guardianRelationship">Relationship</Label>
              <Controller name="guardianRelationship" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select relationship" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="father">Father</SelectItem>
                    <SelectItem value="mother">Mother</SelectItem>
                    <SelectItem value="guardian">Guardian</SelectItem>
                  </SelectContent>
                </Select>
              )} />
              {errors.guardianRelationship && <p className="text-sm text-destructive">{errors.guardianRelationship.message}</p>}
            </div>
             <div className="space-y-2">
              <Label htmlFor="guardianContact">Contact Number</Label>
              <Controller name="guardianContact" control={control} render={({ field }) => <Input id="guardianContact" {...field} />} />
              {errors.guardianContact && <p className="text-sm text-destructive">{errors.guardianContact.message}</p>}
            </div>
             <div className="space-y-2">
              <Label htmlFor="guardianOccupation">Occupation</Label>
              <Controller name="guardianOccupation" control={control} render={({ field }) => <Input id="guardianOccupation" placeholder="Optional" {...field} />} />
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
       <motion.div {...sectionAnimation} transition={{ delay: 0.3 }}>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <FileUp /> Identification & Documents
                </CardTitle>
                <CardDescription>
                Upload required documents in JPEG, PNG, or PDF format.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderFileInput('profilePhoto', 'Profile Photo')}
                {renderFileInput('aadhaarCard', 'Aadhaar Card / ID Proof')}
                {renderFileInput('signature', 'Signature')}
                {renderFileInput('casteCertificate', 'Caste Certificate (if applicable)')}
                {renderFileInput('residentialProof', 'Residential Proof (optional)')}
            </CardContent>
        </Card>
      </motion.div>

    </form>
  );
}

    