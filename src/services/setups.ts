import { supabase } from '../utils/supabase';
import type { TradingSetup } from '../types/database';

export async function fetchSetups(userId: string, onlyActive = false): Promise<TradingSetup[]> {
  let query = supabase.from('trading_setups').select('*').eq('user_id', userId);
  if (onlyActive) query = query.eq('is_active', true);
  query = query.order('code', { ascending: true });
  const { data } = await query;
  return (data as TradingSetup[]) ?? [];
}

export type SetupInput = Pick<
  TradingSetup,
  'code' | 'name' | 'description' | 'min_rr' | 'sl_buffer_pips' | 'entry_tf'
>;

export async function insertSetup(userId: string, input: SetupInput): Promise<TradingSetup> {
  const { data } = await supabase
    .from('trading_setups')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  return data as TradingSetup;
}

export async function updateSetup(
  id: string,
  patch: Partial<SetupInput> & { is_active?: boolean }
): Promise<TradingSetup> {
  const { data } = await supabase
    .from('trading_setups')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return data as TradingSetup;
}

export async function setSetupActive(id: string, isActive: boolean): Promise<TradingSetup> {
  return updateSetup(id, { is_active: isActive });
}