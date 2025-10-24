'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Cell } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { departmentData } from '@/lib/data';

const disciplineColors: { [key: string]: string } = {
  'Arts': 'hsl(var(--chart-1))',
  'Science': 'hsl(var(--chart-2))',
  'Commerce': 'hsl(var(--chart-3))',
  'Education': 'hsl(var(--chart-4))',
  'Fine Arts': 'hsl(var(--chart-5))',
};

const CustomLegend = () => {
    return (
      <div className="flex justify-center items-center flex-wrap gap-4 mt-4">
        {Object.entries(disciplineColors).map(([discipline, color]) => (
          <div key={discipline} className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
            <span className="text-xs text-muted-foreground">{discipline}</span>
          </div>
        ))}
      </div>
    );
};

export function OverviewChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Thesis Submissions Overview</CardTitle>
        <CardDescription>Department-wise thesis counts, color-coded by discipline.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={departmentData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <XAxis
              dataKey="name"
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              angle={-45}
              textAnchor="end"
              interval={0}
              height={70}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
                borderRadius: 'var(--radius)',
              }}
              labelStyle={{ fontWeight: 'bold' }}
              formatter={(value, name, props) => [`${value} (${props.payload.discipline})`, 'Submissions']}
            />
            <Bar dataKey="total" radius={[4, 4, 0, 0]} name="Submissions">
              {departmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={disciplineColors[entry.discipline] || '#ccc'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <CustomLegend />
      </CardContent>
    </Card>
  );
}
