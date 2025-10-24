
'use client';

import { useMemo } from 'react';
import { departmentData } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Building } from 'lucide-react';

export default function DepartmentsPage() {
  const departmentsByDiscipline = useMemo(() => {
    return departmentData.reduce((acc, dept) => {
      const discipline = dept.discipline || 'Other';
      if (!acc[discipline]) {
        acc[discipline] = [];
      }
      acc[discipline].push(dept);
      return acc;
    }, {} as Record<string, typeof departmentData>);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
        <p className="text-muted-foreground">
          List of all departments and their chairmen, categorized by discipline.
        </p>
      </div>

      <div className="grid gap-8">
        {Object.entries(departmentsByDiscipline).map(([discipline, depts]) => (
          <Card key={discipline}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-6 w-6" />
                {discipline}
              </CardTitle>
              <CardDescription>
                Departments under the {discipline} discipline.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {depts.map((dept) => (
                  <div key={dept.name} className="flex flex-col rounded-lg border bg-card p-4">
                    <h3 className="font-semibold text-blue-800 dark:text-blue-400">{dept.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Chairman: {dept.chairman}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
