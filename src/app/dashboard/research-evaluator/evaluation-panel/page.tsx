import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function EvaluationPanelPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Evaluation Panel</h1>
        <p className="text-muted-foreground">
          Select a thesis from the "Assigned Theses" page to start an evaluation.
        </p>
      </div>
      <Card className="flex items-center justify-center h-96">
        <CardContent className="text-center">
            <p className="text-muted-foreground">Please select a thesis to evaluate.</p>
        </CardContent>
      </Card>
    </div>
  );
}