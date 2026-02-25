import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';
import type { Principal } from '@dfinity/principal';

interface CreateTruckParams {
  userId: Principal;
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

export function useCreateTruck() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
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
    }: CreateTruckParams) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createTruck(
        userId,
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
      toast.success('Truck created successfully');
    },
    onError: (error: unknown) => {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to create truck: ${msg}`);
    },
  });
}
