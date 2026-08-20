import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../lib/auth';
import {
  fetchTrades,
  insertTrade,
  updateTrade,
  type TradeInsertInput,
} from '../services/trades';
import type { TradeJournalUpdate } from '../types/database';

export function useTrades() {
  const { user } = useAuth();
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: ['trades', userId],
    queryFn: () => fetchTrades(userId),
    enabled: !!userId,
  });
}

export function useInsertTrade() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (trade: TradeInsertInput) => insertTrade(userId, trade),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades'] });
    },
  });
}

export function useUpdateTrade() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: TradeJournalUpdate }) =>
      updateTrade(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades'] });
    },
  });
}