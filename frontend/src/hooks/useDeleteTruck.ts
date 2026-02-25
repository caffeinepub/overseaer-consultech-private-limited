import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

export function useDeleteTruck() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (truckId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteTruck(truckId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allTrucks'] });
      queryClient.invalidateQueries({ queryKey: ['allCertificates'] });
      toast.success('Truck deleted successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete truck: ${error?.message ?? 'Unknown error'}`);
    },
  });
}
