import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';

interface StatsCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  isLoading?: boolean;
}

export function StatsCard({ label, value, icon: Icon, isLoading }: StatsCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-10 w-10 rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-slate-500 font-medium">{label}</p>
            <p className="text-3xl font-bold text-[#1a1a2e]">
              {value.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 bg-[#2ec99e]/10 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-[#2ec99e]" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
