import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Truck } from '../backend';

export function useGetAllTrucks() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Truck[]>({
    queryKey: ['allTrucks'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTrucks();
    },
    enabled: !!actor && !actorFetching,
  });
}
