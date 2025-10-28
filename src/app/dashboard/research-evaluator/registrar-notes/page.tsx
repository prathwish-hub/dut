import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

export default function RegistrarNotesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Registrar Notes</h1>
        <p className="text-muted-foreground">
          Notes, clarifications, or requests from the Registrar's office.
        </p>
      </div>
      <Card>
        <CardContent className="p-6 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold">No Notes Found</h3>
          <p className="mt-2 text-muted-foreground">
            There are currently no notes or requests from the Registrar.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}