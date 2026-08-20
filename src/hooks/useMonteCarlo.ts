import { useCallback, useMemo, useState } from 'react';
import { runMonteCarlo, type MonteCarloResult } from '../features/montecarlo/engine';
import { mulberry32 } from '../lib/random';

export function useMonteCarlo(
  pool: number[],
  iterations: number,
  startingBalance: number
): { result: MonteCarloResult | null; rerun: () => void } {
  const [seed, setSeed] = useState(1);

  const result = useMemo<MonteCarloResult | null>(() => {
    if (pool.length < 5 || startingBalance <= 0) return null;
    return runMonteCarlo(pool, iterations, startingBalance, mulberry32(seed));
  }, [pool, iterations, startingBalance, seed]);

  const rerun = useCallback(() => setSeed((s) => s + 1), []);

  return { result, rerun };
}