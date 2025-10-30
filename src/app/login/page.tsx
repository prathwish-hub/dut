'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { users } from '@/lib/data';
import { GraduationCap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ClientOnly from '@/components/client-only';
import Link from 'next/link';

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState('');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = () => {
    const selectedUser = users.find((user) => user.role === selectedRole);

    if (selectedUser) {
      // In a real app, you'd validate credentials here.
      // For this prototype, we'll just store the user and redirect.
      localStorage.setItem('currentUser', JSON.stringify(selectedUser));
      toast({
        title: 'Login Successful',
        description: `Welcome, ${selectedUser.name}!`,
      });
      router.push('/dashboard');
    } else {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please select a role and try again.',
      });
    }
  };

  const uniqueRoles = [...new Set(users.map(user => user.role))];

  return (
    <ClientOnly>
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Card className="w-full max-w-sm">
          <CardHeader className="items-center text-center">
            <GraduationCap className="mb-2 h-10 w-10 text-primary" />
            <CardTitle className="text-2xl">DU-TTES Login</CardTitle>
            <CardDescription>
              Davangere University Thesis Tracking System
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="role">Select Your Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select a role..." />
                </SelectTrigger>
                <SelectContent>
                  {uniqueRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-id">Login ID</Label>
              <Input
                id="login-id"
                placeholder="Enter your Login ID"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button className="w-full" onClick={handleLogin}>
              Login
            </Button>
            <div className="text-center text-sm">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="underline text-primary">
                Sign up
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </ClientOnly>
  );
}
