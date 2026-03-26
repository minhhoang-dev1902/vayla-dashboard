import { Card, CardContent } from '../../../components/ui/card';
import { Platform } from '../../shared/types/common.types';

interface PlatformCardProps {
  platform: Platform;
}

export function PlatformCard({ platform }: PlatformCardProps) {
  return (
    <Card className="bg-[#1a2035] border-[#2a3045] min-w-[280px]">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Platform Header */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#2ec99e] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">{platform.logo}</span>
            </div>
            <div>
              <h3 className="text-white font-semibold">{platform.name}</h3>
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-3">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">
                Fees Collected
              </p>
              <p className="text-white text-xl font-bold">{platform.feesCollected}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">
                Distributed
              </p>
              <p className="text-white text-xl font-bold">{platform.distributed}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
