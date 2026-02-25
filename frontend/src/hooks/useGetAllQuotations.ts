import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { InsuranceQuote } from '../backend';

export function useGetAllQuotations() {
  const { actor, isFetching } = useActor();

  return useQuery<InsuranceQuote[]>({
    queryKey: ['allQuotations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllQuotes();
    },
    enabled: !!actor && !isFetching,
  });
}
