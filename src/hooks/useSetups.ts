import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../lib/auth';
import { fetchSetups, insertSetup, updateSetup, type SetupInput } from '../services/setups';
import type { TradingSetup } from '../types/database';

export function useSetups(onlyActive = false) {
  const { user } = useAuth();
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: ['setups', userId, onlyActive],
    queryFn: () => fetchSetups(userId, onlyActive),
    enabled: !!userId,
  });
}

export function useSaveSetup() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SetupInput) => insertSetup(userId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['setups'] });
    },
  });
}

export function useUpdateSetup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<SetupInput> & { is_active?: boolean };
    }) => updateSetup(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['setups'] });
    },
  });
}

export function useSetupOptions(): TradingSetup[] {
  const { data } = useSetups(true);
  return data ?? [];
}