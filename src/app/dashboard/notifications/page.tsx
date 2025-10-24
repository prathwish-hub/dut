'use client';

import { useState, useEffect } from 'react';
import { notifications as allNotifications } from '@/lib/data';
import type { Notification } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CheckCircle,
  Mail,
  FileCheck2,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

const iconMap: { [key: string]: React.ElementType } = {
  'Thesis Approved by Guide': ThumbsUp,
  'Examiners Assigned': UserCheck,
  'Evaluation Completed': FileCheck2,
  'VC Final Approval': CheckCircle,
  default: Mail,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<Notification[]>(allNotifications);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const toggleReadStatus = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              You have {unreadCount} unread messages.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-2">
            {notifications.map((notification) => {
              const Icon = iconMap[notification.title] || iconMap.default;
              return (
                <div
                  key={notification.id}
                  className={cn(
                    'flex items-start gap-4 p-4 border-b transition-colors',
                    !notification.read
                      ? 'bg-muted/50'
                      : 'hover:bg-muted/50'
                  )}
                >
                  <div className="relative">
                    <Icon className="h-6 w-6 text-muted-foreground mt-1" />
                    {!notification.read && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                      </span>
                    )}
                  </div>
                  <div className="flex-1 grid gap-1">
                    <p className="font-semibold">{notification.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {notification.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isClient ? formatDistanceToNow(new Date(notification.timestamp), {
                        addSuffix: true,
                      }) : new Date(notification.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleReadStatus(notification.id)}
                  >
                    {notification.read ? 'Mark as Unread' : 'Mark as Read'}
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
      {notifications.length === 0 && (
        <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                <Mail className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">No new notifications</h3>
                <p className="text-muted-foreground mt-2">You're all caught up!</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
