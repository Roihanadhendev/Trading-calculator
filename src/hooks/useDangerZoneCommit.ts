import { useCallback, useState } from 'react';
import { todayKey } from '../lib/date';

const KEY_PREFIX = 'onyx:commit:';

export function isCommittedToday(): boolean {
  return localStorage.getItem(`${KEY_PREFIX}${todayKey()}`) === 'true';
}

export function commitToday(): void {
  localStorage.setItem(`${KEY_PREFIX}${todayKey()}`, 'true');
}

export function useDangerZoneCommit() {
  const [committed, setCommitted] = useState<boolean>(isCommittedToday());

  const commit = useCallback(() => {
    commitToday();
    setCommitted(true);
  }, []);

  return { committed, commit };
}