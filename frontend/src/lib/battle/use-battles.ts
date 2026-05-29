'use client';

import { useCallback, useEffect, useState } from 'react';
import { battleApi } from '@/lib/api';
import { FALLBACK_BATTLE_TIERS, mergeApiBattle } from '@/lib/battle/battle-catalog';
import { useAuth } from '@/components/providers/auth-provider';
import type { Battle } from '@/lib/types/battle';

function applyUnlockFromLevel(tiers: typeof FALLBACK_BATTLE_TIERS, level: number) {
  return tiers.map((t) => ({
    ...t,
    unlocked: level >= t.requiredLevel,
  }));
}

export function useBattles() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [battles, setBattles] = useState<Battle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const loadBattles = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUsingFallback(false);

    try {
      const res = await battleApi.list();
      const data = res.data?.data;

      if (Array.isArray(data) && data.length > 0) {
        setBattles(data.map(mergeApiBattle));
        return;
      }

      const level = user?.level ?? 1;
      const fallback = applyUnlockFromLevel(FALLBACK_BATTLE_TIERS, level);
      setBattles(fallback.map(mergeApiBattle));
      setUsingFallback(true);
      setError(
        'Battle tiers are not in the database yet. Showing defaults — run `python seed.py --force` in the backend folder.'
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not load battles. Is the backend running on port 5000?';
      setError(msg);

      const level = user?.level ?? 1;
      const fallback = applyUnlockFromLevel(FALLBACK_BATTLE_TIERS, level);
      setBattles(fallback.map(mergeApiBattle));
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, [user?.level]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setBattles([]);
      setLoading(false);
      return;
    }
    loadBattles();
  }, [authLoading, isAuthenticated, loadBattles]);

  return { battles, loading: loading || authLoading, error, usingFallback, reload: loadBattles };
}
