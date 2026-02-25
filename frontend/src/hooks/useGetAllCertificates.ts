import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Certificate } from '../backend';

export function useGetAllCertificates() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Certificate[]>({
    queryKey: ['allCertificates'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCertificates();
    },
    enabled: !!actor && !actorFetching,
  });
}
