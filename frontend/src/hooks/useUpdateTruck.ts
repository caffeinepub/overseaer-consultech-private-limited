import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

interface UpdateTruckParams {
  truckId: bigint;
  truckNumber: string;
  model: string;
  registrationDate: bigint;
  ownerName: string;
  otherDetails: string;
  engineNumber: string;
  chassisNumber: string;
  registrationNumber: string;
  insurancePolicyNumber: string;
  insuranceExpiryDate: bigint;
}

export function useUpdateTruck() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      truckId,
      truckNumber,
      model,
      registrationDate,
      ownerName,
      otherDetails,
      engineNumber,
      chassisNumber,
      registrationNumber,
      insurancePolicyNumber,
      insuranceExpiryDate,
    }: UpdateTruckParams) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTruck(
        truckId,
        truckNumber,
        model,
        registrationDate,
        ownerName,
        otherDetails,
        engineNumber,
        chassisNumber,
        registrationNumber,
        insurancePolicyNumber,
        insuranceExpiryDate,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allTrucks'] });
      toast.success('Truck updated successfully');
    },
    onError: (error: unknown) => {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to update truck: ${msg}`);
    },
  });
}
