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

const vcProfileSchema = z.object({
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

type VCProfileForm = z.infer<typeof vcProfileSchema>;

const sectionAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.1 },
};

export default function VCPersonalPage() {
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
  } = useForm<VCProfileForm>({
    resolver: zodResolver(vcProfileSchema),
    defaultValues: {
      name: '',
      email: '',
      university: 'Davangere University',
      designation: 'Vice-Chancellor',
      department: 'Administration',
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
          designation: 'Vice-Chancellor',
          department: 'Administration',
          employeeCode: 'VC-001',
          officeContact: '+91 8192 223344',
          officeAddress: 'Vice-Chancellor\'s Office, Shivagangotri, Davangere, Karnataka 577007',
        });
      }
    }
  }, [reset, isClient]);

  const onSubmit = (data: VCProfileForm) => {
    setIsSaving(true);
    console.log('VC Profile Data:', data);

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
          <h1 className="text-3xl font-bold tracking-tight">Vice-Chancellor Profile</h1>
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
            <div className="md:col-span-1 flex flex-col items-center gap-4 border-r-0 md:border-r pr-0 md:pr-6">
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
              <div className="text-center mt-4">
                <p className="font-bold text-xl">{currentUser.name}</p>
                <p className="text-muted-foreground">Vice-Chancellor</p>
              </div>
            </div>
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Controller name="name" control={control} render={({ field }) => <Input id="name" {...field} readOnly className="bg-muted" />} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="designation">Designation</Label>
                <Controller name="designation" control={control} render={({ field }) => <Input id="designation" {...field} readOnly className="bg-muted" />} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="university">University Name</Label>
                <Controller name="university" control={control} render={({ field }) => <Input id="university" {...field} readOnly className="bg-muted" />} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Controller name="department" control={control} render={({ field }) => <Input id="department" {...field} readOnly className="bg-muted" />} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="employeeCode">Official ID Number</Label>
                <Controller name="employeeCode" control={control} render={({ field }) => <Input id="employeeCode" {...field} readOnly className="bg-muted" />} />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div {...sectionAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Phone /> Contact & Administrative Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="email">Office Email</Label>
              <Controller name="email" control={control} render={({ field }) => <Input id="email" {...field} />} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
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
          <CardFooter className="justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => reset()}>Reset Changes</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save All Changes
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </form>
  );
}
