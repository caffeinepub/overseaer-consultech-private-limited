import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

interface ApproveQuotationParams {
  quoteId: bigint;
  premium: bigint;
  remarks: string;
}

export function useApproveQuotation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ quoteId, premium, remarks }: ApproveQuotationParams) => {
      if (!actor) throw new Error('Actor not available');
      await actor.approveQuotation(quoteId, premium, remarks);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allQuotations'] });
      toast.success('Quotation approved successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to approve quotation.');
    },
  });
}
