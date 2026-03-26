import { useQuery } from '@tanstack/react-query';
import { fetchDashboardStats, fetchPlatforms } from '../../../lib/mockData';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
  });
}

export function usePlatforms() {
  return useQuery({
    queryKey: ['platforms'],
    queryFn: fetchPlatforms,
  });
}
