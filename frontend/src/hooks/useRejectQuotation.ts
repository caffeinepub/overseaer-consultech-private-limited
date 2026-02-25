import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

interface RejectQuotationParams {
  quoteId: bigint;
  reason: string;
}

export function useRejectQuotation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ quoteId, reason }: RejectQuotationParams) => {
      if (!actor) throw new Error('Actor not available');
      await actor.rejectQuotation(quoteId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allQuotations'] });
      toast.success('Quotation rejected.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to reject quotation.');
    },
  });
}
