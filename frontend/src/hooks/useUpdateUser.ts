import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';
import type { UserRole } from '../backend';
import type { Principal } from '@dfinity/principal';

interface UpdateUserParams {
  userId: Principal;
  role: UserRole;
}

export function useUpdateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: UpdateUserParams) => {
      if (!actor) throw new Error('Actor not available');
      // Use assignCallerUserRole to update a user's role
      return actor.assignCallerUserRole(userId, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('User role updated successfully');
    },
    onError: (error: unknown) => {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to update user role: ${msg}`);
    },
  });
}
