import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { InsuranceQuote } from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetUserQuotations(principal?: Principal) {
  const { actor, isFetching } = useActor();

  return useQuery<InsuranceQuote[]>({
    queryKey: ['userQuotations', principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.getUserQuotes(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}
