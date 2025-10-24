import { StatsCards } from '@/components/dashboard/stats-cards';
import { OverviewChart } from '@/components/dashboard/overview-chart';
import { RecentSubmissions } from '@/components/dashboard/recent-submissions';
import { Button } from '@/components/ui/button';
import { FilePlus2 } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <Button>
          <FilePlus2 className="mr-2 h-4 w-4" />
          Submit Thesis
        </Button>
      </div>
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
