
'use client';

import { useMemo } from 'react';
import { theses } from '@/lib/data';
import type { Thesis, ThesisMilestone } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { FileText, Milestone } from 'lucide-react';

export default function MilestonesPage() {
  const milestones = useMemo(() => {
    const milestoneData: Record<ThesisMilestone, Thesis[]> = {
      Proposal: [],
      Synopsis: [],
      Final: [],
      Viva: [],
    };
    theses.forEach(thesis => {
      if (milestoneData[thesis.milestone]) {
        milestoneData[thesis.milestone].push(thesis);
      }
    });
    return milestoneData;
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Milestone /> Milestones Overview
        </h1>
        <p className="text-muted-foreground">
          Track thesis submissions across all key research milestones.
        </p>
      </div>

      <Accordion type="multiple" defaultValue={['Proposal', 'Synopsis']} className="space-y-4">
        {Object.entries(milestones).map(([milestone, thesisList]) => (
          <AccordionItem key={milestone} value={milestone}>
            <AccordionTrigger className="text-lg font-semibold bg-muted/50 px-4 rounded-md">
                <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5"/>
                    <span>{milestone}</span>
                    <Badge variant="secondary">{thesisList.length}</Badge>
                </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-4 pt-4 md:grid-cols-2">
                {thesisList.length > 0 ? (
                  thesisList.map(thesis => (
                    <Card key={thesis.id}>
                      <CardHeader>
                        <CardTitle className="text-base">
                          <Link href={`/dashboard/theses/${thesis.id}`} className="hover:underline text-primary">
                            {thesis.title}
                          </Link>
                        </CardTitle>
                        <CardDescription>
                          {thesis.scholar.name} - {thesis.department}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge variant={thesis.status === 'Approved' ? 'default' : 'outline'}>{thesis.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-muted-foreground p-4 col-span-full text-center">No submissions for this milestone.</p>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
