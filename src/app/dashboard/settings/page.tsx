
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>
            This page will show user settings. This is a placeholder.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Settings content will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
