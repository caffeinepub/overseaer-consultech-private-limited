import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';
import type { UserRole } from '../backend';
import type { Principal } from '@dfinity/principal';

interface CreateUserParams {
  targetUser: Principal;
  role: UserRole;
}

export function useCreateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ targetUser, role }: CreateUserParams) => {
      if (!actor) throw new Error('Actor not available');
      // Use assignCallerUserRole to assign a role to a user principal
      return actor.assignCallerUserRole(targetUser, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('User role assigned successfully');
    },
    onError: (error: unknown) => {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to assign user role: ${msg}`);
    },
  });
}
