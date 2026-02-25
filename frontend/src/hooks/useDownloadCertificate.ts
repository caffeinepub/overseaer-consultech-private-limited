import { useMutation } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

export function useDownloadCertificate() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (certificate: { id: bigint; certificateName: string; fileData: Uint8Array }) => {
      // fileData is already available from the certificate object fetched earlier
      const blob = new Blob([new Uint8Array(certificate.fileData)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${certificate.certificateName}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
    onSuccess: () => {
      toast.success('Certificate downloaded successfully');
    },
    onError: (error: unknown) => {
      toast.error('Failed to download certificate. Please try again.');
      console.error('Download error:', error);
    },
  });
}
