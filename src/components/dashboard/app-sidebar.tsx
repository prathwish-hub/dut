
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
import { Bell, BookCopy, GraduationCap, Home, Settings, User, BarChart, FileUp, Users, Milestone, Building } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '../ui/badge';
import Link from 'next/link';
import { departmentData, users } from '@/lib/data';
import { useEffect, useState, useMemo } from 'react';
import type { User as UserType } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"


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
  const isRegistrarOrVC = currentUser?.role === 'Registrar' || currentUser?.role === 'VC';

  const departmentsByDiscipline = useMemo(() => {
    return departmentData.reduce((acc, dept) => {
        (acc[dept.discipline] = acc[dept.discipline] || []).push(dept);
        return acc;
    }, {} as Record<string, typeof departmentData>);
  }, []);


  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <GraduationCap className="size-8 text-sidebar-primary" />
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold text-sidebar-foreground">DU-TTES</h2>
            <p className="text-xs text-sidebar-foreground/70">Thesis Tracker</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
                <Link href="/dashboard">
                    <Home />
                    <span>Dashboard</span>
                </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {isScholar && (
            <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/submit">
                        <FileUp />
                        <span>Submit Thesis</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          {isGuide && (
            <>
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
                    <Link href="/dashboard/milestones">
                        <Milestone />
                        <span>Milestones</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          )}

          {isRegistrarOrVC && (
            <>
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
                    <Link href="/dashboard/analytics">
                        <BarChart />
                        <span>Analytics</span>
                    </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                    <Accordion type="multiple" className="w-full">
                        <AccordionItem value="departments" className="border-none">
                            <AccordionTrigger className="hover:no-underline hover:bg-sidebar-accent text-sm font-medium rounded-md px-2 py-1.5 h-8">
                                <div className="flex items-center gap-2">
                                    <Building />
                                    <span>Departments</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="text-sidebar-foreground/80">
                                <Accordion type="multiple" className="w-full pl-5">
                                {Object.entries(departmentsByDiscipline).map(([discipline, depts]) => (
                                    <AccordionItem value={discipline} key={discipline} className="border-l border-sidebar-border">
                                        <AccordionTrigger className="text-xs hover:no-underline pl-4 py-1.5">
                                            {discipline}
                                        </AccordionTrigger>
                                        <AccordionContent className="pl-4 pb-0">
                                            <ul className="space-y-1 pt-1">
                                                {depts.map(dept => (
                                                    <li key={dept.name} className="text-xs py-1 pl-4 border-l border-sidebar-border ml-2">
                                                        <p className='font-semibold'>{dept.name}</p>
                                                        <p className="text-sidebar-foreground/60 text-[11px]">{dept.chairman}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                </Accordion>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                    <Link href="/dashboard/examiners">
                        <User />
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
