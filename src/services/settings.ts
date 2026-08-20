import { supabase } from '../utils/supabase';
import type { UserSettings, UserSettingsInsert } from '../types/database';

export async function fetchUserSettings(userId: string): Promise<UserSettings | null> {
  const { data } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return (data as UserSettings) ?? null;
}

export async function createUserSettings(settings: UserSettingsInsert): Promise<UserSettings> {
  const { data } = await supabase.from('user_settings').insert(settings).select().single();
  return data as UserSettings;
}

export async function updateUserSettings(
  userId: string,
  patch: Partial<Pick<UserSettings, 'active_balance' | 'pip_value' | 'risk_per_trade_percent' | 'max_daily_loss_percent'>>
): Promise<UserSettings> {
  const { data } = await supabase
    .from('user_settings')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();
  return data as UserSettings;
}