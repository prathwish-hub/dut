
'use client';

import {
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import { Bell, BookCopy, GraduationCap, Home, Settings, User as UserIcon, BarChart, FileUp, Users, Milestone, Building, Brain, Lightbulb, BookOpen, FolderKanban, FileCheck, MessageSquare, Award, Shield } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '../ui/badge';
import Link from 'next/link';
import { users } from '@/lib/data';
import { useEffect, useState } from 'react';
import type { User as UserType } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

export function AppSidebar() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const isScholar = currentUser?.role === 'Scholar';
  const isGuide = currentUser?.role === 'Guide';
  const isRegistrar = currentUser?.role === 'Registrar';
  const isVC = currentUser?.role === 'VC';


  const mainDashboardLink = isVC ? "/dashboard/vc" : "/dashboard";

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <GraduationCap className="size-8 text-sidebar-primary" />
          <div className="flex flex-col">
            <h2 className="font-headline text-lg font-semibold text-sidebar-foreground">DU-TTES</h2>
            <p className="text-xs text-sidebar-foreground/70">Thesis Tracker</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
                <Link href={mainDashboardLink}>
                    <Home />
                    <span>Dashboard</span>
                </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {isScholar && (
            <>
              <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                      <Link href="/dashboard/submit">
                          <FileUp />
                          <span>Submit Thesis</span>
                      </Link>
                  </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarSeparator />
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/scholar/personal-details">
                        <UserIcon />
                        <span>Personal Details</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/scholar/admission-details">
                        <GraduationCap />
                        <span>Admission Details</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/scholar/coursework">
                        <BookOpen />
                        <span>Coursework</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/scholar/research-works">
                        <Brain />
                        <span>Research Works</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/scholar/ideas-notes">
                        <Lightbulb />
                        <span>Ideas & Notes</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/scholar/statistics">
                        <BarChart />
                        <span>Statistics</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarSeparator />
            </>
          )}

          {isGuide && (
            <>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/guide/personal">
                        <UserIcon />
                        <span>Personal</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                 <SidebarMenuButton asChild>
                    <Link href="/dashboard/theses">
                        <BookCopy />
                        <span>Theses</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                 <SidebarMenuButton asChild>
                    <Link href="/dashboard/my-scholars">
                        <Users />
                        <span>My Scholars</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/guide/assignments">
                        <FolderKanban />
                        <span>Assignments</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/milestones">
                        <Milestone />
                        <span>Milestones</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          )}

          {isRegistrar && (
            <>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/registrar/personal">
                        <UserIcon />
                        <span>Personal Profile</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                 <SidebarMenuButton asChild>
                    <Link href="/dashboard/theses">
                        <BookCopy />
                        <span>Theses</span>
                        <Badge className="ml-auto" variant="secondary">12</Badge>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/registrar/scholars">
                        <Users />
                        <span>Scholars Directory</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/registrar/awarded-scholars">
                        <Award />
                        <span>Awarded Scholars</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/registrar/guides-list">
                        <GraduationCap />
                        <span>Guides Directory</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/milestones">
                        <Milestone />
                        <span>Milestones</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/analytics">
                        <BarChart />
                        <span>Analytics</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                 <SidebarMenuButton asChild>
                    <Link href="/dashboard/departments">
                        <Building />
                        <span>Departments</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/examiners">
                        <UserIcon />
                        <span>Examiners</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          )}
          
          {isVC && (
             <>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/vc/personal">
                        <UserIcon />
                        <span>Personal Profile</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                 <SidebarMenuButton asChild>
                    <Link href="/dashboard/theses">
                        <BookCopy />
                        <span>All Theses</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/vc/scholars">
                        <Users />
                        <span>Scholars Directory</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/registrar/awarded-scholars">
                        <Award />
                        <span>Awarded Scholars</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/registrar/guides-list">
                        <GraduationCap />
                        <span>Guides Directory</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/analytics">
                        <BarChart />
                        <span>Analytics</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                 <SidebarMenuButton asChild>
                    <Link href="/dashboard/departments">
                        <Building />
                        <span>Departments</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/vc/examiners">
                        <Shield />
                        <span>Examiners</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          )}


           <SidebarMenuItem>
            <SidebarMenuButton asChild>
                <Link href="/dashboard/notifications">
                    <Bell />
                    <span>Notifications</span>
                </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton asChild>
                <Link href="/dashboard/settings">
                    <Settings />
                    <span>Settings</span>
                </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        {currentUser ? (
            <div className="p-4 flex items-center gap-3">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                    <AvatarFallback>
                        {currentUser.name.split(' ').map((n) => n[0]).join('')}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold text-sm text-sidebar-foreground">{currentUser.name}</p>
                    <p className="text-xs text-sidebar-foreground/70">{currentUser.role}</p>
                </div>
            </div>
        ) : (
             <div className="p-4 flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                </div>
            </div>
        )}
      </SidebarFooter>
    </>
  );
}
