import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Truck } from '../backend';
import type { Principal } from '@dfinity/principal';

export function useGetUserTrucks(userId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Truck[]>({
    queryKey: ['userTrucks', userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getUserTrucks(userId);
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}
