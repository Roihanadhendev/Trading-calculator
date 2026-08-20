import { useMemo } from 'react';
import type { TradeJournal, UserSettings } from '../types/database';

export interface DashboardMetrics {
  totalTrades: number;
  closedTrades: number;
  wins: number;
  losses: number;
  winRate: number | null;
  avgRRR: number | null;
  avgConsecutiveWins: number;
  avgConsecutiveLosses: number;
  cumulativePnl: number;
  activeBalance: number;
  equityCurve: { trade: number; equity: number }[];
  winLoss: { name: string; value: number; fill: string }[];
  maxDrawdown: number;
}

function average(arr: number[]): number {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

export function computeDashboardMetrics(
  trades: TradeJournal[],
  settings: UserSettings | undefined
): DashboardMetrics {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.execution_time).getTime() - new Date(b.execution_time).getTime()
  );
  const closed = sorted.filter((t) => t.pl_r !== null && t.pl_r !== undefined);
  const wins = closed.filter((t) => Number(t.pl_r) > 0);
  const losses = closed.filter((t) => Number(t.pl_r) < 0);
  const winRate = closed.length ? (wins.length / closed.length) * 100 : null;
  const avgRRR = closed.length
    ? closed.reduce((s, t) => s + Number(t.pl_r), 0) / closed.length
    : null;
  const cumulativePnl = closed.reduce((s, t) => s + Number(t.pl_nominal ?? 0), 0);

  const streaks: number[] = [];
  const streakLosses: number[] = [];
  let cur = 0;
  let curType: 'win' | 'loss' | null = null;
  for (const t of closed) {
    const type = Number(t.pl_r) > 0 ? 'win' : 'loss';
    if (curType === type) {
      cur += 1;
    } else {
      if (curType && cur > 0) (curType === 'win' ? streaks : streakLosses).push(cur);
      cur = 1;
      curType = type;
    }
  }
  if (curType && cur > 0) (curType === 'win' ? streaks : streakLosses).push(cur);

  let running = 0;
  const equityCurve = closed.map((t, i) => {
    running += Number(t.pl_nominal ?? 0);
    return { trade: i + 1, equity: running };
  });

  let peak = -Infinity;
  let maxDrawdown = 0;
  for (const p of equityCurve) {
    if (p.equity > peak) peak = p.equity;
    if (peak > 0) {
      const dd = (peak - p.equity) / peak;
      if (dd > maxDrawdown) maxDrawdown = dd;
    }
  }

  return {
    totalTrades: trades.length,
    closedTrades: closed.length,
    wins: wins.length,
    losses: losses.length,
    winRate,
    avgRRR,
    avgConsecutiveWins: average(streaks),
    avgConsecutiveLosses: average(streakLosses),
    cumulativePnl,
    activeBalance: Number(settings?.active_balance ?? 0),
    equityCurve,
    winLoss: [
      { name: 'Wins', value: wins.length, fill: '#10b981' },
      { name: 'Losses', value: losses.length, fill: '#f43f5e' },
    ],
    maxDrawdown,
  };
}

export function useDashboardMetrics(
  trades: TradeJournal[],
  settings: UserSettings | undefined
): DashboardMetrics {
  return useMemo(() => computeDashboardMetrics(trades, settings), [trades, settings]);
}