
'use client';

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { theses as allTheses } from '@/lib/data';
import { useMemo } from 'react';

export function SubmissionTrendChart() {
  const trendData = useMemo(() => {
    const counts: { [key: string]: number } = {
        'Jan': 0, 'Feb': 0, 'Mar': 0, 'Apr': 0, 'May': 0, 'Jun': 0,
        'Jul': 0, 'Aug': 0, 'Sep': 0, 'Oct': 0, 'Nov': 0, 'Dec': 0,
    };
    allTheses.forEach(thesis => {
      if (counts[thesis.submissionMonth] !== undefined) {
        counts[thesis.submissionMonth]++;
      }
    });
    return Object.keys(counts).map(month => ({ month, submissions: counts[month] }));
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submission Trends</CardTitle>
        <CardDescription>Monthly thesis submission trends over the last year.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip
                contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                }}
            />
            <Line type="monotone" dataKey="submissions" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
