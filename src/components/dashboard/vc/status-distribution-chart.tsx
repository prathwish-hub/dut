
'use client';

import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell, Legend } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { theses as allTheses } from '@/lib/data';
import { useMemo } from 'react';
import type { ThesisStatus } from '@/lib/types';

const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
    'hsl(var(--primary))',
    'hsl(var(--destructive))',
];

export function StatusDistributionChart() {
  const statusData = useMemo(() => {
    const counts: Record<ThesisStatus, number> = {
        'Submitted': 0, 'With Guide': 0, 'With Registrar': 0, 'Approved': 0,
        'Rejected': 0, 'Examiners Assigned': 0, 'Evaluation Pending': 0,
        'With Evaluator': 0, 'Evaluation Completed': 0, 'With VC': 0, 'Awarded': 0
    };
    allTheses.forEach(thesis => {
        if (thesis.status === 'Approved') {
            counts['Awarded']++; // Combine approved into awarded for VC view
        } else if (counts[thesis.status] !== undefined) {
            counts[thesis.status]++;
        }
    });
    return Object.entries(counts)
        .filter(([, value]) => value > 0)
        .map(([name, value]) => ({ name, value }));
  }, []);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Thesis Status Distribution</CardTitle>
        <CardDescription>Current status overview of all theses in the system.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                return (
                  <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}
            >
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                }}
            />
            <Legend wrapperStyle={{fontSize: "12px"}}/>
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
