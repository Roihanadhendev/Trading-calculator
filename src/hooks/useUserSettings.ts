import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../lib/auth';
import { createUserSettings, fetchUserSettings, updateUserSettings } from '../services/settings';
import type { UserSettings } from '../types/database';

const DEFAULTS = {
  active_balance: 3000,
  pip_value: 10,
  risk_per_trade_percent: 2.0,
  max_daily_loss_percent: 5.0,
};

export function useUserSettings() {
  const { user } = useAuth();
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: ['user_settings', userId],
    queryFn: async (): Promise<UserSettings> => {
      const existing = await fetchUserSettings(userId);
      if (existing) return existing;
      return createUserSettings({ user_id: userId, ...DEFAULTS });
    },
    enabled: !!userId,
  });
}

export type SettingsPatch = Partial<
  Pick<UserSettings, 'active_balance' | 'pip_value' | 'risk_per_trade_percent' | 'max_daily_loss_percent'>
>;

export function useUpdateUserSettings() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: SettingsPatch) => updateUserSettings(userId, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_settings', userId] });
    },
  });
}