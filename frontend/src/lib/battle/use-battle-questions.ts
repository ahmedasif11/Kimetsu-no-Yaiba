'use client';

import { useEffect, useState } from 'react';
import { quizApi } from '@/lib/api';
import { mapApiToScenario } from '@/lib/battle/map-quiz-scenario';
import type { BattleTier, QuizScenario } from '@/lib/types/battle';

export function useBattleQuestions(tier: BattleTier) {
  const [scenarios, setScenarios] = useState<QuizScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    quizApi
      .getBattleQuestions(tier)
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (Array.isArray(data) && data.length > 0) {
          setScenarios(data.map((q, i) => mapApiToScenario(q, i)));
        } else {
          setScenarios([]);
          setError('No battle questions available. Run backend seed.');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setScenarios([]);
          setError(err?.response?.data?.message ?? 'Could not load battle questions');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tier]);

  return { scenarios, loading, error };
}
