import { Calendar, FileText, Clock, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { WelcomeBanner } from './components/WelcomeBanner';
import { StatsCard } from './components/StatsCard';
import { PlatformCard } from './components/PlatformCard';
import { EventsTable } from '../events/components/EventsTable';
import { useDashboardStats, usePlatforms } from './hooks/useDashboardStats';
import { useEvents } from '../events/hooks/useEvents';
import * as ScrollArea from '@radix-ui/react-scroll-area';

export default function Dashboard() {
  const { data: stats, isLoading: isStatsLoading } = useDashboardStats();
  const { data: platforms, isLoading: isPlatformsLoading } = usePlatforms();
  const { data: events, isLoading: isEventsLoading } = useEvents();

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <WelcomeBanner adminName="Admin User" />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          label="Active Events"
          value={stats?.activeEvents ?? 0}
          icon={Calendar}
          isLoading={isStatsLoading}
        />
        <StatsCard
          label="Total Submissions"
          value={stats?.totalSubmissions ?? 0}
          icon={FileText}
          isLoading={isStatsLoading}
        />
        <StatsCard
          label="Settlement Pending"
          value={stats?.settlementPending ?? 0}
          icon={Clock}
          isLoading={isStatsLoading}
        />
        <StatsCard
          label="Total Users"
          value={stats?.totalUsers ?? 0}
          icon={Users}
          isLoading={isStatsLoading}
        />
      </div>

      {/* Platform Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Platform Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {isPlatformsLoading ? (
            <div className="flex gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="min-w-[280px] h-48" />
              ))}
            </div>
          ) : (
            <ScrollArea.Root className="w-full overflow-hidden">
              <ScrollArea.Viewport className="w-full">
                <div className="flex gap-4 pb-4">
                  {platforms?.map((platform) => (
                    <PlatformCard key={platform.id} platform={platform} />
                  ))}
                </div>
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar
                className="flex select-none touch-none p-0.5 bg-slate-100 transition-colors duration-150 ease-out hover:bg-slate-200 data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:h-2.5"
                orientation="horizontal"
              >
                <ScrollArea.Thumb className="flex-1 bg-slate-300 rounded-[10px] relative before:content-[''] before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:w-full before:h-full before:min-w-[44px] before:min-h-[44px]" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          )}
        </CardContent>
      </Card>

      {/* Events Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Events</CardTitle>
        </CardHeader>
        <CardContent>
          {isEventsLoading ? (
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
