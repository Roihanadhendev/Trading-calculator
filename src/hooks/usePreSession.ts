import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../lib/auth';
import {
  fetchPreSession,
  insertPreSession,
  updatePreSession,
  type PreSessionInput,
} from '../services/preSessions';

export function usePreSession(date: string) {
  const { user } = useAuth();
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: ['pre_session', userId, date],
    queryFn: () => fetchPreSession(userId, date),
    enabled: !!userId && !!date,
  });
}

export function useSavePreSession() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { id?: string; data: PreSessionInput }) =>
      input.id
        ? updatePreSession(input.id, input.data)
        : insertPreSession(userId, input.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pre_session'] });
    },
  });
}