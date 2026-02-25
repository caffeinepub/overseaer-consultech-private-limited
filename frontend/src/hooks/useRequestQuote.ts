import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { InsuranceType } from '../backend';
import { toast } from 'sonner';

interface RequestQuoteParams {
  truckId: bigint;
  insuranceType: InsuranceType;
  remarks: string;
}

export function useRequestQuote() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ truckId, insuranceType, remarks }: RequestQuoteParams) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitQuotationRequest(truckId, insuranceType, remarks);
    },
    onSuccess: () => {
      const principal = identity?.getPrincipal();
      if (principal) {
        queryClient.invalidateQueries({ queryKey: ['userQuotations', principal.toString()] });
      }
      toast.success('Quotation request submitted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit quotation request.');
    },
  });
}
