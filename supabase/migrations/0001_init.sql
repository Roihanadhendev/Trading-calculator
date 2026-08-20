-- ============================================================
-- Onyx: Trade Journal & Risk Management — Initial Schema
-- Jalankan di Supabase SQL Editor atau via `supabase db push`
-- ============================================================

-- 1) ENUMS ------------------------------------------------------
create type public.journal_direction as enum ('BUY', 'SELL');
create type public.session_name as enum ('LONDON', 'NEW_YORK', 'OVERLAP');
create type public.bias_h1 as enum ('BULLISH', 'BEARISH', 'RANGING');
create type public.trade_status as enum ('OPEN', 'HIT_TP', 'HIT_SL', 'BREAKEVEN');

-- 2) user_settings ----------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active_balance numeric(18,2) not null default 0,
  pip_value numeric(12,2) not null default 10,
  risk_per_trade_percent numeric(5,2) not null default 2.0,
  max_daily_loss_percent numeric(5,2) not null default 5.0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) trading_setups ---------------------------------------------
create table if not exists public.trading_setups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  code varchar(4) not null,
  name varchar(100) not null,
  description text,
  min_rr numeric(6,2) not null default 2.0,
  sl_buffer_pips numeric(10,2) not null default 10,
  entry_tf varchar(20) not null default 'M15',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, code)
);

-- 4) daily_pre_sessions -----------------------------------------
create table if not exists public.daily_pre_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null default current_date,
  physical_mental_state smallint not null default 3 check (physical_mental_state between 1 and 5),
  high_impact_news text,
  bias_h1 public.bias_h1 not null default 'RANGING',
  key_levels_sr_ob_fvg text,
  volume_profile jsonb,
  scenarios jsonb,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

-- 5) trade_journals ---------------------------------------------
create table if not exists public.trade_journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pre_session_id uuid references public.daily_pre_sessions (id) on delete set null,
  execution_time timestamptz not null default now(),
  session_name public.session_name not null default 'LONDON',
  pair varchar(16) not null default 'XAUUSD',
  direction public.journal_direction not null default 'BUY',
  setup_id uuid references public.trading_setups (id) on delete set null,
  lot_size numeric(12,2),
  risk_amount numeric(18,2),
  entry_price numeric(18,2),
  stop_loss numeric(18,2),
  take_profit numeric(18,2),
  confluences text[] not null default '{}',
  sop_compliance boolean,
  sop_violation_notes text,
  news_context text,
  emotion text,
  status public.trade_status not null default 'OPEN',
  pl_r numeric(10,2),
  pl_nominal numeric(18,2),
  management_actions text,
  lesson_learned text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6) RLS POLICIES (per-user) ------------------------------------
alter table public.user_settings enable row level security;
alter table public.trading_setups enable row level security;
alter table public.daily_pre_sessions enable row level security;
alter table public.trade_journals enable row level security;

create policy "own settings" on public.user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own setups" on public.trading_setups
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own pre_sessions" on public.daily_pre_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own journals" on public.trade_journals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 7) Indexes ----------------------------------------------------
create index if not exists idx_setups_user_active on public.trading_setups (user_id, is_active);
create index if not exists idx_presession_user_date on public.daily_pre_sessions (user_id, date desc);
create index if not exists idx_journals_user_time on public.trade_journals (user_id, execution_time desc);

-- 8) Auto-provision settings + default setups on signup ---------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.user_settings (user_id, active_balance, pip_value, risk_per_trade_percent, max_daily_loss_percent)
  values (new.id, 3000, 10, 2.0, 5.0);

  insert into public.trading_setups (user_id, code, name, description, min_rr, sl_buffer_pips, entry_tf) values
    (new.id, 'A', 'Breakout + Retest S/R', 'Breakout impulsif di S/R mayor, entry saat retest dengan rejection candle atau pin bar.', 2.0, 12, 'M5'),
    (new.id, 'B', 'Pullback ke OB / FVG', 'Setelah BOS di M15/M30, entry pullback ke OB/FVG confluent dengan S/R mayor.', 2.0, 15, 'M15'),
    (new.id, 'C', 'Reversal Premium/Discount', 'Fibonacci retracement — buy di discount, sell di premium.', 1.5, 14, 'M15'),
    (new.id, 'D', 'Liquidity Sweep + Reversal', 'Stop hunt di equal highs/lows, entry setelah konfirmasi reversal.', 3.0, 10, 'M15');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();