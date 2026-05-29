'use client';

import { useEffect, useState } from 'react';
import { trainingApi } from '@/lib/api';
import type { SessionLog } from '@/lib/types/dojo';

type HistoryItem = {
  id: string;
  grade?: string;
  totalXpEarned?: number;
  correctCount?: number;
  totalQuestions?: number;
  completedAt?: string;
};

function mapHistoryToLog(item: HistoryItem): SessionLog {
  const grade = item.grade ?? '—';
  const xp = item.totalXpEarned ?? 0;
  const correct = item.correctCount ?? 0;
  const total = item.totalQuestions ?? 6;

  return {
    id: item.id,
    title: `Training Session — Grade ${grade}`,
    meta: `${correct}/${total} correct`,
    xp: `+${xp} XP`,
    type: grade === 'D' ? 'error' : grade === 'S' || grade === 'A' ? 'success' : 'neutral',
  };
}

export function useTrainingHistory() {
  const [archiveLogs, setArchiveLogs] = useState<SessionLog[]>([]);

  useEffect(() => {
    let cancelled = false;

    trainingApi
      .getHistory(1)
      .then((res) => {
        if (cancelled) return;
        const items = res.data?.data;
        if (Array.isArray(items)) {
          setArchiveLogs(items.map((item: HistoryItem) => mapHistoryToLog(item)));
        }
      })
      .catch(() => {
        /* archive optional */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return archiveLogs;
}
