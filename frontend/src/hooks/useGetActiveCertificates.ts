import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Certificate } from '../backend';

export function useGetActiveCertificates(truckId: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Certificate[]>({
    queryKey: ['activeCertificates', truckId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      // getTruckCertificates already returns only active certificates for the truck
      return actor.getTruckCertificates(truckId);
    },
    enabled: !!actor && !actorFetching,
  });
}
