
import {
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import { Bell, BookCopy, GraduationCap, Home, Settings, User, BarChart } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '../ui/badge';
import Link from 'next/link';

export function AppSidebar() {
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
            <SidebarMenuButton asChild>
                <Link href="/dashboard/examiners">
                    <User />
                    <span>Examiners</span>
                </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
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
        <div className="p-4 flex items-center gap-3">
            <Avatar className="h-9 w-9">
                <AvatarImage src="https://picsum.photos/seed/user2/40/40" alt="Dr. Priya Singh" />
                <AvatarFallback>PS</AvatarFallback>
            </Avatar>
            <div>
                <p className="font-semibold text-sm text-sidebar-foreground">Dr. Priya Singh</p>
                <p className="text-xs text-sidebar-foreground/70">Guide</p>
            </div>
        </div>
      </SidebarFooter>
    </>
  );
}
