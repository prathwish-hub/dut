import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowUpRight, BookOpen, CheckCircle, Percent } from 'lucide-react';

export function StatsCards() {
  const stats = [
    {
      title: 'Total Submissions',
      value: '1,284',
      change: '+12.5%',
      icon: <BookOpen className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: 'Approved Theses',
      value: '972',
      change: '+8.2%',
      icon: <CheckCircle className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: 'Avg. Plagiarism',
      value: '11.4%',
      change: '-1.1%',
      icon: <Percent className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: 'Research Progress Index',
      value: '8.2/10',
      change: '+0.5',
      icon: <ArrowUpRight className="h-4 w-4 text-muted-foreground" />,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            {stat.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.change} from last month</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
