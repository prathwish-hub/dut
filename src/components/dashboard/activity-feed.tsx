
'use client';

import { useState, useEffect } from 'react';
import type { Activity } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { formatDistanceToNow } from 'date-fns';

export function ActivityFeed({ activities }: { activities: Activity[] }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <ul className="space-y-6">
      {activities.map((activity) => (
        <li key={activity.id} className="flex gap-4">
          <Avatar className="h-8 w-8">
            <AvatarImage src={activity.user.avatarUrl} />
            <AvatarFallback>
              {activity.user.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1 text-sm">
            <p>
              <span className="font-medium">{activity.user.name}</span>{' '}
              <span className="text-muted-foreground">{activity.action.toLowerCase()}</span>
            </p>
            {activity.details && (
              <p className="text-xs text-muted-foreground bg-muted p-2 rounded-md">{activity.details}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {isClient ? formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true }) : new Date(activity.timestamp).toLocaleDateString()}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
