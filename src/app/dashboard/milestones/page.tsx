
'use client';

import { useMemo } from 'react';
import { theses as allTheses } from '@/lib/data';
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
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Milestone } from 'lucide-react';

const milestones: ThesisMilestone[] = ['Proposal', 'Synopsis', 'Final', 'Viva'];

export default function MilestonesPage() {
  const thesesByMilestone = useMemo(() => {
    const grouped: { [key in ThesisMilestone]?: Thesis[] } = {};
    allTheses.forEach((thesis) => {
      if (!grouped[thesis.milestone]) {
        grouped[thesis.milestone] = [];
      }
      grouped[thesis.milestone]?.push(thesis);
    });
    return grouped;
  }, []);

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'default';
      case 'Rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2"><Milestone /> Milestones Overview</h1>
        <p className="text-muted-foreground">
          Track the progress of all theses across different research milestones.
        </p>
      </div>

      <Accordion type="multiple" defaultValue={milestones} className="space-y-4">
        {milestones.map((milestone) => (
          <AccordionItem key={milestone} value={milestone}>
            <AccordionTrigger className="text-xl font-semibold">
              {milestone} Stage ({thesesByMilestone[milestone]?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              {thesesByMilestone[milestone] && thesesByMilestone[milestone]!.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {thesesByMilestone[milestone]!.map((thesis) => (
                    <Card key={thesis.id}>
                      <CardHeader>
                        <CardTitle className="text-base">
                           <Link href={`/dashboard/theses/${thesis.id}`} className="hover:underline text-primary">
                            {thesis.title}
                           </Link>
                        </CardTitle>
                        <CardDescription>{thesis.scholar.name} - {thesis.department}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-muted-foreground">Status</p>
                            <Badge variant={getBadgeVariant(thesis.status)}>{thesis.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  No theses at this milestone.
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
