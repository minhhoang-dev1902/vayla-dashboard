import { Badge } from '../../../components/ui/badge';
import { Event } from '../../shared/types/common.types';

interface EventStatusBadgeProps {
  status: Event['status'];
}

export function EventStatusBadge({ status }: EventStatusBadgeProps) {
  const statusConfig = {
    active: { variant: 'success' as const, label: 'Active' },
    pending: { variant: 'warning' as const, label: 'Pending' },
    draft: { variant: 'secondary' as const, label: 'Draft' },
    closed: { variant: 'destructive' as const, label: 'Closed' },
  };

  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
