import { supabase } from '../utils/supabase';
import type { TradeJournal, TradeJournalUpdate } from '../types/database';

export async function fetchTrades(userId: string): Promise<TradeJournal[]> {
  const { data } = await supabase
    .from('trade_journals')
    .select('*')
    .eq('user_id', userId)
    .order('execution_time', { ascending: true });
  return (data as TradeJournal[]) ?? [];
}

export type TradeInsertInput = Omit<
  TradeJournal,
  'id' | 'user_id' | 'created_at' | 'updated_at' | 'pre_session_id'
> & { pre_session_id?: string | null };

export async function insertTrade(userId: string, trade: TradeInsertInput): Promise<TradeJournal> {
  const { data } = await supabase
    .from('trade_journals')
    .insert({ ...trade, user_id: userId })
    .select()
    .single();
  return data as TradeJournal;
}

export async function updateTrade(id: string, patch: TradeJournalUpdate): Promise<TradeJournal> {
  const { data } = await supabase
    .from('trade_journals')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return data as TradeJournal;
}