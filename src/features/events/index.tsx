import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { EventsTable } from './components/EventsTable';
import { useEvents } from './hooks/useEvents';
import { Skeleton } from '../../components/ui/skeleton';

export default function EventsPage() {
  const { data: events, isLoading } = useEvents();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Active Events</h1>
        <p className="text-slate-600">Manage and monitor all active events</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Events</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <EventsTable data={events ?? []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
