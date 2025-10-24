
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            This page will show notifications. This is a placeholder.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Notification content will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
