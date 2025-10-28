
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
import { User, Save, Loader2, Calendar as CalendarIcon, GraduationCap, CreditCard, FileUp, ShieldCheck } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { departmentData, users } from '@/lib/data';
import { Switch } from '@/components/ui/switch';

const admissionDetailsSchema = z.object({
  admissionNumber: z.string().min(1, 'Admission number is required'),
  degree: z.string().min(1, 'Degree/Program is required'),
  department: z.string().min(1, 'Department is required'),
  researchDomain: z.string().min(1, 'Research domain is required'),
  admissionDate: z.date({ required_error: "Date of admission is required." }),
  joiningYear: z.number().min(2000, 'Invalid year').max(new Date().getFullYear(), 'Invalid year'),
  admissionMode: z.string().min(1, 'Mode of admission is required'),
  researchGuide: z.string().min(1, 'Research guide is required'),
  coGuide: z.string().optional(),
  admissionCategory: z.string().min(1, 'Admission category is required'),
  totalFee: z.number().positive('Must be a positive number').optional(),
  feesPaid: z.number().nonnegative('Cannot be negative').optional(),
  paymentMode: z.string().optional(),
  transactionNo: z.string().optional(),
  feeReceipt: z.any().optional(),
  admissionLetter: z.any().optional(),
  registrationCertificate: z.any().optional(),
  admissionVerified: z.boolean().default(false),
});

type AdmissionDetailsForm = z.infer<typeof admissionDetailsSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function AdmissionDetailsPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const guideUsers = users.filter(user => user.role === 'Guide');
  const departmentOptions = departmentData.map(d => d.name);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<AdmissionDetailsForm>({
    resolver: zodResolver(admissionDetailsSchema),
    defaultValues: {
      joiningYear: new Date().getFullYear(),
      admissionMode: 'Full-time',
      admissionCategory: 'University',
      degree: 'Ph.D.',
      feesPaid: 0,
      totalFee: 0,
    },
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);
      // Here you would fetch existing data from Firestore and reset the form
    }
  }, [reset]);

  const watchedFields = watch();
  
  const profileCompleteness = useMemo(() => {
    const totalFields = 15; // Approximate number of fields
    const filledFields = Object.values(watchedFields).filter(value => {
      return value !== '' && value !== undefined && value !== null && value !== 0;
    }).length;
    return Math.round((filledFields / totalFields) * 100);
  }, [watchedFields]);

  const pendingFees = useMemo(() => {
    const total = watchedFields.totalFee || 0;
    const paid = watchedFields.feesPaid || 0;
    return total - paid;
  }, [watchedFields.totalFee, watchedFields.feesPaid]);


  const onSubmit = (data: AdmissionDetailsForm) => {
    setIsSaving(true);
    console.log('Form data:', data);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your admission details have been saved successfully.',
      });
    }, 1500);
  };
  
   const renderFileInput = (name: keyof AdmissionDetailsForm, label: string) => (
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
          <h1 className="text-3xl font-bold tracking-tight">Admission Details</h1>
          <p className="text-muted-foreground">
            Manage your admission information and documents.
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

       <Card>
        <CardHeader>
          <CardTitle>Admission Profile Completeness</CardTitle>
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
              <GraduationCap /> Admission Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-2">
                <Label htmlFor="admissionNumber">Admission Number</Label>
                <Controller name="admissionNumber" control={control} render={({ field }) => <Input id="admissionNumber" {...field} />} />
                {errors.admissionNumber && <p className="text-sm text-destructive">{errors.admissionNumber.message}</p>}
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
                          {departmentOptions.map(dept => <SelectItem key={dept} value={dept}>{dept}</SelectItem>)}
                      </SelectContent>
                  </Select>
              )} />
              {errors.department && <p className="text-sm text-destructive">{errors.department.message}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="researchDomain">Research Domain / Area</Label>
                <Controller name="researchDomain" control={control} render={({ field }) => <Input id="researchDomain" {...field} />} />
                {errors.researchDomain && <p className="text-sm text-destructive">{errors.researchDomain.message}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="admissionDate">Date of Admission</Label>
                <Controller name="admissionDate" control={control} render={({ field }) => (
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
                {errors.admissionDate && <p className="text-sm text-destructive">{errors.admissionDate.message}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="joiningYear">Joining Year</Label>
                <Controller name="joiningYear" control={control} render={({ field }) => <Input id="joiningYear" type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} />} />
                {errors.joiningYear && <p className="text-sm text-destructive">{errors.joiningYear.message}</p>}
            </div>
            
             <div className="space-y-2">
                <Label htmlFor="admissionMode">Mode of Admission</Label>
                <Controller name="admissionMode" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Mode" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Full-time">Full-time</SelectItem>
                            <SelectItem value="Part-time">Part-time</SelectItem>
                            <SelectItem value="External">External</SelectItem>
                        </SelectContent>
                    </Select>
                )} />
            </div>

             <div className="space-y-2">
                <Label htmlFor="researchGuide">Research Guide</Label>
                 <Controller name="researchGuide" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Guide" /></SelectTrigger>
                        <SelectContent>
                           {guideUsers.map(guide => <SelectItem key={guide.id} value={guide.name}>{guide.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )} />
                {errors.researchGuide && <p className="text-sm text-destructive">{errors.researchGuide.message}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="coGuide">Co-Guide (Optional)</Label>
                <Controller name="coGuide" control={control} render={({ field }) => <Input id="coGuide" {...field} />} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="admissionCategory">Admission Category</Label>
                <Controller name="admissionCategory" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="University">University</SelectItem>
                            <SelectItem value="Affiliated College">Affiliated College</SelectItem>
                        </SelectContent>
                    </Select>
                )} />
            </div>

          </CardContent>
        </Card>
      </motion.div>
      
      <motion.div {...sectionAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard /> Fees &amp; Proof Uploads
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="totalFee">Total Fee</Label>
              <Controller name="totalFee" control={control} render={({ field }) => <Input id="totalFee" type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} />} />
            </div>
             <div className="space-y-2">
              <Label htmlFor="feesPaid">Fees Paid</Label>
              <Controller name="feesPaid" control={control} render={({ field }) => <Input id="feesPaid" type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} />} />
            </div>
             <div className="space-y-2">
              <Label>Pending Fees</Label>
              <Input value={pendingFees.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentMode">Payment Mode</Label>
              <Controller name="paymentMode" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select Mode" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Online">Online</SelectItem>
                            <SelectItem value="DD">Demand Draft</SelectItem>
                            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        </SelectContent>
                    </Select>
                )} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="transactionNo">Transaction / Receipt No.</Label>
              <Controller name="transactionNo" control={control} render={({ field }) => <Input id="transactionNo" {...field} />} />
            </div>
            {renderFileInput('feeReceipt', 'Upload Fee Receipt')}
            {renderFileInput('admissionLetter', 'Upload Admission Letter')}
            {renderFileInput('registrationCertificate', 'Upload Registration Certificate')}
          </CardContent>
        </Card>
      </motion.div>
      
       <motion.div {...sectionAnimation} transition={{ delay: 0.2 }}>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShieldCheck /> Verification Summary
                </CardTitle>
                <CardDescription>
                    This section is updated by the university administration.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-1">
                        <Label htmlFor="admission-verified">Admission Verified</Label>
                        <p className="text-xs text-muted-foreground">
                            {watchedFields.admissionVerified ? 'Your admission has been successfully verified.' : 'Your admission is pending verification.'}
                        </p>
                    </div>
                    <Controller
                        name="admissionVerified"
                        control={control}
                        render={({ field }) => (
                            <Switch
                            id="admission-verified"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled // Scholars cannot change this
                            aria-readonly
                            />
                        )}
                    />
                </div>
            </CardContent>
        </Card>
       </motion.div>
    </form>
  );
}

    