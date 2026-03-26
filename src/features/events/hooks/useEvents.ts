import { useQuery } from '@tanstack/react-query';
import { fetchEvents } from '../../../lib/mockData';

export function useEvents() {
  return useQuery({
    queryKey: ['events'],
    queryFn: fetchEvents,
  });
}
