
'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

export default function DepartmentsPage() {
  const [selectedDept, setSelectedDept] = useState<{ name: string; chairman: string } | null>(null);

  const departments = {
    Arts: [
      { name: 'Kannada', chairman: 'Dr. Ravi Prakash' },
      { name: 'English', chairman: 'Dr. Meera Sharma' },
      { name: 'Economics', chairman: 'Dr. Arjun Gupta' },
      { name: 'History', chairman: 'Dr. Sita Devi' },
      { name: 'Political Science', chairman: 'Dr. Vikram Singh' },
      { name: 'Sociology', chairman: 'Dr. Anjali Mehta' },
      { name: 'Urdu', chairman: 'Dr. Imran Khan' },
      { name: 'Criminology', chairman: 'Dr. Kiran Bedi' },
      { name: 'Psychology', chairman: 'Dr. Mohan Agashe' },
      { name: 'Journalism', chairman: 'Dr. Nidhi Razdan' },
      { name: 'Yoga Science', chairman: 'Dr. B.K.S. Iyengar' },
    ],
    Science: [
      { name: 'Biochemistry', chairman: 'Dr. Venkatraman Ramakrishnan' },
      { name: 'Biotechnology', chairman: 'Dr. Kiran Mazumdar-Shaw' },
      { name: 'Botany', chairman: 'Dr. Jagadish Chandra Bose' },
      { name: 'Chemistry', chairman: 'Dr. C.N.R. Rao' },
      { name: 'Computer Science', chairman: 'Dr. V. Rajaraman' },
      { name: 'Environmental Science', chairman: 'Dr. Sunita Narain' },
      { name: 'Food Technology', chairman: 'Dr. V. Prakash' },
      { name: 'Mathematics', chairman: 'Dr. S. Ramanujan' },
      { name: 'Microbiology', chairman: 'Dr. C. V. Raman' },
      { name: 'Physics', chairman: 'Dr. Homi Bhabha' },
      { name: 'Statistics', chairman: 'Dr. C.R. Rao' },
      { name: 'Zoology', chairman: 'Dr. Salim Ali' },
    ],
    Commerce: [
      { name: 'Commerce', chairman: 'Dr. R. K. Laxman' },
      { name: 'Management', chairman: 'Dr. Verghese Kurien' },
    ],
    Education: [
      { name: 'Education', chairman: 'Dr. Sarvepalli Radhakrishnan' },
      { name: 'Physical Education', chairman: 'Dr. P. T. Usha' },
    ],
    'Fine Arts': [
      { name: 'Applied Art', chairman: 'Dr. M.F. Husain' },
      { name: 'Painting', chairman: 'Dr. Raja Ravi Varma' },
      { name: 'Sculpture', chairman: 'Dr. Ramkinkar Baij' },
      { name: 'Animation', chairman: 'Dr. G. Aravin' },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Departments Directory</h1>
        <p className="text-muted-foreground">
          Explore all departments and their chairmen, categorized by discipline.
        </p>
      </div>

      <Accordion type="multiple" className="space-y-4">
        {Object.entries(departments).map(([discipline, deptList]) => (
          <AccordionItem key={discipline} value={discipline}>
            <AccordionTrigger className="text-lg font-semibold">
              {discipline} ({deptList.length})
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {deptList.map((dept) => (
                  <Card
                    key={dept.name}
                    className="cursor-pointer hover:shadow-md transition"
                    onClick={() => setSelectedDept(dept)}
                  >
                    <CardHeader>
                      <CardTitle className="text-base">{dept.name}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {selectedDept && (
        <Card className="border-2 border-blue-500 mt-8">
          <CardHeader>
            <CardTitle className="text-xl font-bold">{selectedDept.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              <strong>Chairman:</strong> {selectedDept.chairman}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setSelectedDept(null)}
            >
              Close
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
