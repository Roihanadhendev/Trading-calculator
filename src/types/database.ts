export type JournalDirection = 'BUY' | 'SELL';
export type SessionName = 'LONDON' | 'NEW_YORK' | 'OVERLAP';
export type BiasH1 = 'BULLISH' | 'BEARISH' | 'RANGING';
export type TradeStatus = 'OPEN' | 'HIT_TP' | 'HIT_SL' | 'BREAKEVEN';

export interface UserSettings {
  user_id: string;
  active_balance: number;
  pip_value: number;
  risk_per_trade_percent: number;
  max_daily_loss_percent: number;
  created_at: string;
  updated_at: string;
}

export type UserSettingsInsert = Omit<UserSettings, 'created_at' | 'updated_at'>;

export interface TradingSetup {
  id: string;
  user_id: string;
  code: string;
  name: string;
  description: string | null;
  min_rr: number;
  sl_buffer_pips: number;
  entry_tf: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VolumeProfile {
  poc: number | null;
  vah: number | null;
  val: number | null;
}

export interface Scenarios {
  if_bullish?: string;
  if_bearish?: string;
}

export interface DailyPreSession {
  id: string;
  user_id: string;
  date: string;
  physical_mental_state: number;
  high_impact_news: string | null;
  bias_h1: BiasH1;
  key_levels_sr_ob_fvg: string | null;
  volume_profile: VolumeProfile | null;
  scenarios: Scenarios | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TradeJournal {
  id: string;
  user_id: string;
  pre_session_id: string | null;
  execution_time: string;
  session_name: SessionName;
  pair: string;
  direction: JournalDirection;
  setup_id: string | null;
  lot_size: number | null;
  risk_amount: number | null;
  entry_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  confluences: string[];
  sop_compliance: boolean | null;
  sop_violation_notes: string | null;
  news_context: string | null;
  emotion: string | null;
  status: TradeStatus;
  pl_r: number | null;
  pl_nominal: number | null;
  management_actions: string | null;
  lesson_learned: string | null;
  created_at: string;
  updated_at: string;
}

export type TradeJournalInsert = Omit<
  TradeJournal,
  'id' | 'created_at' | 'updated_at' | 'pre_session_id'
> & { pre_session_id?: string | null };

export type TradeJournalUpdate = Partial<
  Pick<
    TradeJournal,
    | 'status'
    | 'pl_r'
    | 'pl_nominal'
    | 'management_actions'
    | 'lesson_learned'
    | 'sop_compliance'
    | 'sop_violation_notes'
    | 'news_context'
    | 'emotion'
    | 'lot_size'
    | 'risk_amount'
    | 'stop_loss'
    | 'take_profit'
  >
>;