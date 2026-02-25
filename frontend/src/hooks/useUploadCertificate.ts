import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

interface UploadCertificateParams {
  truckId: bigint;
  certificateName: string;
  fileData: Uint8Array;
}

export function useUploadCertificate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ truckId, certificateName, fileData }: UploadCertificateParams) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadCertificate(truckId, certificateName, fileData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allCertificates'] });
      queryClient.invalidateQueries({ queryKey: ['activeCertificates'] });
      toast.success('Certificate uploaded successfully. Previous certificates have been deactivated.');
    },
    onError: (error: any) => {
      toast.error(`Failed to upload certificate: ${error?.message ?? 'Unknown error'}`);
    },
  });
}
