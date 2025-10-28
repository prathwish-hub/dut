
import { StatsCards } from '@/components/dashboard/stats-cards';
import { OverviewChart } from '@/components/dashboard/overview-chart';
import { RecentSubmissions } from '@/components/dashboard/recent-submissions';
import { VcAnalyticsDashboard } from '@/components/dashboard/vc/vc-analytics-dashboard';
import { users } from '@/lib/data';

// This is a mock implementation. In a real app, you'd get the current user from auth state.
const currentUser = users.find(u => u.role === 'VC');

export default function AnalyticsPage() {

  // The prompt implies a specific analytics page for the VC, 
  // so we'll conditionally render it if the user is a VC.
  // In a real app with role-based routing, you might have this at /dashboard/vc/analytics
  if (currentUser?.role === 'VC') {
    return <VcAnalyticsDashboard />;
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
      <StatsCards />
       <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <OverviewChart />
        </div>
        <div>
          <RecentSubmissions />
        </div>
      </div>
    </div>
  );
}
