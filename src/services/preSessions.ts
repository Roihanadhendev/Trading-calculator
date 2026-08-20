import { supabase } from '../utils/supabase';
import type { DailyPreSession, BiasH1, VolumeProfile, Scenarios } from '../types/database';

export interface PreSessionInput {
  date: string;
  physical_mental_state: number;
  high_impact_news?: string;
  bias_h1: BiasH1;
  key_levels_sr_ob_fvg?: string;
  volume_profile?: VolumeProfile;
  scenarios?: Scenarios;
  is_completed?: boolean;
}

export async function fetchPreSession(
  userId: string,
  date: string
): Promise<DailyPreSession | null> {
  const { data } = await supabase
    .from('daily_pre_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();
  return (data as DailyPreSession) ?? null;
}

export async function insertPreSession(userId: string, input: PreSessionInput): Promise<DailyPreSession> {
  const { data } = await supabase
    .from('daily_pre_sessions')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  return data as DailyPreSession;
}

export async function updatePreSession(
  id: string,
  patch: Partial<PreSessionInput>
): Promise<DailyPreSession> {
  const { data } = await supabase
    .from('daily_pre_sessions')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return data as DailyPreSession;
}