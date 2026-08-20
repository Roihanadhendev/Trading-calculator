import type { TradeJournal } from '../../types/database';

export interface MonteCarloPath {
  label: string;
  color: string;
  equity: number[];
}

export interface MonteCarloResult {
  iterations: number;
  sampleSize: number;
  pDrawdown10: number;
  pDrawdown20: number;
  pDrawdown50: number;
  riskOfRuin: number;
  paths: MonteCarloPath[];
}

interface RunRecord {
  final: number;
  maxDD: number;
  ruined: boolean;
  path: number[];
}

export function buildPnlPool(trades: TradeJournal[]): number[] {
  return trades
    .filter((t) => t.pl_nominal !== null && t.pl_nominal !== undefined)
    .map((t) => Number(t.pl_nominal));
}

export function runMonteCarlo(
  pool: number[],
  iterations: number,
  startingBalance: number,
  random: () => number
): MonteCarloResult {
  const sampleSize = Math.max(1, pool.length);
  const runs: RunRecord[] = [];

  for (let i = 0; i < iterations; i++) {
    let equity = startingBalance;
    let peak = equity;
    let maxDD = 0;
    let ruined = false;
    const path: number[] = [equity];

    for (let s = 0; s < sampleSize; s++) {
      const pnl = pool[Math.floor(random() * pool.length)];
      equity += pnl;
      if (equity <= 0) {
        equity = 0;
        ruined = true;
      }
      if (equity > peak) peak = equity;
      if (peak > 0) {
        const dd = (peak - equity) / peak;
        if (dd > maxDD) maxDD = dd;
      }
      path.push(equity);
      if (ruined) break;
    }
    runs.push({ final: equity, maxDD, ruined, path });
  }

  let c10 = 0;
  let c20 = 0;
  let c50 = 0;
  let ruin = 0;
  for (const r of runs) {
    if (r.maxDD > 0.1) c10 += 1;
    if (r.maxDD > 0.2) c20 += 1;
    if (r.maxDD > 0.5) c50 += 1;
    if (r.ruined) ruin += 1;
  }

  const sorted = [...runs].sort((a, b) => b.final - a.final);
  const pick = (index: number): RunRecord => sorted[Math.max(0, Math.min(sorted.length - 1, index))];
  const best = pick(0);
  const median = pick(Math.floor(sorted.length / 2));
  const worst = pick(sorted.length - 1);

  return {
    iterations,
    sampleSize,
    pDrawdown10: (c10 / iterations) * 100,
    pDrawdown20: (c20 / iterations) * 100,
    pDrawdown50: (c50 / iterations) * 100,
    riskOfRuin: (ruin / iterations) * 100,
    paths: [
      { label: 'Terbaik', color: '#10b981', equity: best.path },
      { label: 'Median', color: '#818cf8', equity: median.path },
      { label: 'Terburuk', color: '#f43f5e', equity: worst.path },
    ],
  };
}