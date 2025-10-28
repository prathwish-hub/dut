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
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { User, Save, Loader2, FileUp, Mail, Phone, Building, Badge } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';

const registrarProfileSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  designation: z.string().min(1, 'Designation is required'),
  university: z.string().min(1, 'University name is required'),
  department: z.string().min(1, 'Department is required'),
  employeeCode: z.string().min(1, 'Official ID is required'),
  email: z.string().email('Invalid email address'),
  alternateEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
  officeContact: z.string().min(1, 'Office contact number is required'),
  mobile: z.string().optional(),
  officeAddress: z.string().min(1, 'Office address is required'),
  profilePhotoUrl: z.any().optional(),
});

type RegistrarProfileForm = z.infer<typeof registrarProfileSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.1 },
};

export default function RegistrarPersonalPage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);


  useEffect(() => {
    setIsClient(true);
  }, []);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrarProfileForm>({
    resolver: zodResolver(registrarProfileSchema),
    defaultValues: {
      name: '',
      email: '',
      university: 'Davangere University',
      designation: 'Registrar',
      department: 'Academic Affairs'
    },
  });

  useEffect(() => {
    if (isClient) {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setCurrentUser(user);
          setAvatarPreview(user.avatarUrl);
          reset({
              name: user.name,
              email: user.email,
              university: 'Davangere University',
              designation: 'Registrar',
              department: 'Academic Affairs'
          });
        }
    }
  }, [reset, isClient]);

  const onSubmit = (data: RegistrarProfileForm) => {
    setIsSaving(true);
    console.log('Registrar Profile Data:', data);

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'Success!',
        description: 'Your details have been saved successfully.',
      });
    }, 1500);
  };
  
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  if (!isClient || !currentUser) {
      return (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <Skeleton className="h-10 w-64" />
                <Skeleton className="h-4 w-96 mt-2" />
              </div>
            </div>
             <Skeleton className="h-[250px] w-full" />
             <Skeleton className="h-[300px] w-full" />
          </div>
      );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Registrar Profile</h1>
          <p className="text-muted-foreground">Manage your personal, contact, and administrative details.</p>
        </div>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
          ) : (
            <><Save className="mr-2 h-4 w-4" /> Save Changes</>
          )}
        </Button>
      </div>
      
      <motion.div {...sectionAnimation}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User /> Profile Card</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 flex flex-col items-center gap-4">
                <Avatar className="h-32 w-32 border-2 border-primary">
                    <AvatarImage src={avatarPreview || currentUser.avatarUrl} alt={currentUser.name} />
                    <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <Button asChild variant="outline">
                    <label htmlFor="profile-photo" className="cursor-pointer">
                        <FileUp className="mr-2 h-4 w-4" />
                        Change Photo
                        <input id="profile-photo" type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                    </label>
                </Button>
            </div>
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Controller name="name" control={control} render={({ field }) => <Input id="name" {...field} />} />
                  {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="designation">Designation</Label>
                  <Controller name="designation" control={control} render={({ field }) => <Input id="designation" {...field} />} />
                  {errors.designation && <p className="text-sm text-destructive">{errors.designation.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="university">University Name</Label>
                  <Controller name="university" control={control} render={({ field }) => <Input id="university" {...field} disabled />} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Controller name="department" control={control} render={({ field }) => <Input id="department" {...field} />} />
                  {errors.department && <p className="text-sm text-destructive">{errors.department.message}</p>}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="employeeCode">Official ID Number</Label>
                  <Controller name="employeeCode" control={control} render={({ field }) => <Input id="employeeCode" {...field} />} />
                  {errors.employeeCode && <p className="text-sm text-destructive">{errors.employeeCode.message}</p>}
                </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div {...sectionAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Phone /> Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="email">Office Email</Label>
              <Controller name="email" control={control} render={({ field }) => <Input id="email" {...field} disabled />} />
            </div>
             <div className="space-y-2">
              <Label htmlFor="alternateEmail">Alternate Email</Label>
              <Controller name="alternateEmail" control={control} render={({ field }) => <Input id="alternateEmail" {...field} />} />
               {errors.alternateEmail && <p className="text-sm text-destructive">{errors.alternateEmail.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="officeContact">Office Contact Number</Label>
              <Controller name="officeContact" control={control} render={({ field }) => <Input id="officeContact" {...field} />} />
              {errors.officeContact && <p className="text-sm text-destructive">{errors.officeContact.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile Number (Optional)</Label>
              <Controller name="mobile" control={control} render={({ field }) => <Input id="mobile" {...field} />} />
              {errors.mobile && <p className="text-sm text-destructive">{errors.mobile.message}</p>}
            </div>
             <div className="space-y-2 md:col-span-2">
              <Label htmlFor="officeAddress">Office Address</Label>
              <Controller name="officeAddress" control={control} render={({ field }) => <Textarea id="officeAddress" rows={3} {...field} />} />
              {errors.officeAddress && <p className="text-sm text-destructive">{errors.officeAddress.message}</p>}
            </div>
          </CardContent>
           <CardFooter>
            <Button variant="outline" type="button" onClick={() => reset()}>Reset Changes</Button>
          </CardFooter>
        </Card>
      </motion.div>
    </form>
  );
}
