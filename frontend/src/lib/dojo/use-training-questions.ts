'use client';

import { useEffect, useMemo, useState } from 'react';
import { quizApi } from '@/lib/api';
import { groupQuestionsByPhase, mapApiToTrainingQuestion } from '@/lib/dojo/map-training-question';
import type { TrainingQuestion } from '@/lib/types/dojo';
import {
  QUESTIONS_PER_PHASE,
  TRAINING_PHASES,
  type PhaseConfig,
} from '@/lib/dojo/training-session';

export function useTrainingQuestions(moduleId?: string) {
  const [questions, setQuestions] = useState<TrainingQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    quizApi
      .getTrainingQuestions(moduleId)
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (Array.isArray(data) && data.length > 0) {
          setQuestions(data.map((q, i) => mapApiToTrainingQuestion(q, i)));
        } else {
          setQuestions([]);
          setError('No training questions available. Run backend seed.');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQuestions([]);
          setError(err?.response?.data?.message ?? 'Could not load training questions');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  const phases: PhaseConfig[] = useMemo(() => {
    if (questions.length === 0) return TRAINING_PHASES;

    const grouped = groupQuestionsByPhase(questions);
    const flat: TrainingQuestion[] = [];

    return TRAINING_PHASES.map((phase) => {
      const phaseQs = grouped[phase.phaseNum].slice(0, QUESTIONS_PER_PHASE);
      const startIdx = flat.length;
      flat.push(...phaseQs);

      return {
        ...phase,
        questionIndices: [
          startIdx,
          startIdx + 1,
        ] as [number, number],
      };
    });
  }, [questions]);

  const orderedQuestions = useMemo(() => {
    const grouped = groupQuestionsByPhase(questions);
    return ([1, 2, 3] as const).flatMap((p) => grouped[p].slice(0, QUESTIONS_PER_PHASE));
  }, [questions]);

  return { questions: orderedQuestions, phases, loading, error };
}
