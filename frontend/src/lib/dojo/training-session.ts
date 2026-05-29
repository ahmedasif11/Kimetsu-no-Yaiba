/**
 * TRAINING SESSION UTILITIES
 * ─────────────────────────────────────────────────────────────────
 * Pure functions for session state — no side effects, easy to test.
 *
 * API integration (uncomment when backend is ready):
 *   // import { useCreateTrainingSession } from '@/api-client';
 *   // import { useSubmitAnswer } from '@/api-client';
 *   // import { useCompletePhase } from '@/api-client';
 *   // const { mutate: submitAnswer } = useSubmitAnswer(sessionId);
 *   // const { mutate: completePhase } = useCompletePhase(sessionId);
 */

import {
  INITIAL_METRICS,
  INITIAL_SESSION_LOGS,
  type SessionLog,
  type TrainingQuestion,
} from '@/lib/types/dojo';

export type QuizFeedback = 'success' | 'error' | null;

export interface TrainingMetrics {
  precision: number; // 0–100 — technique accuracy
  hr: number;        // 0–100 — heart-rate focus (display as 100+hr BPM)
  spirit: number;    // 0–100 — spirit connection
}

/** Phase configuration — 3 phases, 2 questions each */
export interface PhaseConfig {
  phaseNum: 1 | 2 | 3;
  name: string;
  label: string;
  questionIndices: [number, number]; // indices into TRAINING_QUESTIONS
  xpPerCorrect: number;
  phaseBonus: number; // awarded if both questions correct
}

export const TRAINING_PHASES: PhaseConfig[] = [
  {
    phaseNum: 1,
    name: 'Foundation',
    label: 'PHASE 1 — FOUNDATION',
    questionIndices: [0, 1],
    xpPerCorrect: 100,
    phaseBonus: 75,
  },
  {
    phaseNum: 2,
    name: 'Refinement',
    label: 'PHASE 2 — REFINEMENT',
    questionIndices: [2, 3],
    xpPerCorrect: 150,
    phaseBonus: 100,
  },
  {
    phaseNum: 3,
    name: 'Mastery',
    label: 'PHASE 3 — MASTERY',
    questionIndices: [4, 5],
    xpPerCorrect: 200,
    phaseBonus: 150,
  },
];

export const QUESTIONS_PER_PHASE = 2;
export const TOTAL_PHASES = TRAINING_PHASES.length;

export function clampMetric(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function updateMetrics(
  prev: TrainingMetrics,
  delta: Partial<TrainingMetrics>
): TrainingMetrics {
  return {
    precision: clampMetric(prev.precision + (delta.precision ?? 0)),
    hr: clampMetric(prev.hr + (delta.hr ?? 0)),
    spirit: clampMetric(prev.spirit + (delta.spirit ?? 0)),
  };
}

export function createLogEntry(
  partial: Omit<SessionLog, 'id'> & { id?: string }
): SessionLog {
  return {
    id: partial.id ?? `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: partial.title,
    meta: partial.meta,
    xp: partial.xp,
    type: partial.type,
  };
}

export function evaluateAnswer(
  question: TrainingQuestion,
  selectedId: string | null
): boolean {
  return selectedId === question.correct;
}

/** Metrics + log for a correct answer — scales with phase difficulty */
export function getCorrectAnswerFeedback(
  question: TrainingQuestion,
  phase: PhaseConfig
): { metrics: Partial<TrainingMetrics>; log: Omit<SessionLog, 'id'> } {
  return {
    metrics: { precision: 12, spirit: 15, hr: 8 },
    log: {
      title: 'Technique Perfected',
      meta: `${phase.name.toUpperCase()} — ${question.title}`,
      xp: `+${phase.xpPerCorrect} XP`,
      type: 'success',
    },
    // API integration: POST /session/:id/answer { questionId, answer: selectedId, isCorrect: true }
  };
}

/** Metrics + log for an incorrect answer */
export function getIncorrectAnswerFeedback(
  question: TrainingQuestion,
  _phase: PhaseConfig
): { metrics: Partial<TrainingMetrics>; log: Omit<SessionLog, 'id'> } {
  return {
    metrics: { precision: -15, spirit: -12, hr: -6 },
    log: {
      title: 'Focus Interrupted',
      meta: `CONCENTRATION BREAK — ${question.phase.toUpperCase()}`,
      xp: '0 XP',
      type: 'error',
    },
    // API integration: POST /session/:id/answer { questionId, answer: selectedId, isCorrect: false }
  };
}

/** Log entry for a skipped question */
export function getSkipFeedback(question: TrainingQuestion): Omit<SessionLog, 'id'> {
  return {
    title: 'Strategic Reset',
    meta: `PHASE BYPASSED — ${question.phase.toUpperCase()}`,
    xp: '0 XP',
    type: 'neutral',
  };
}

/** Log entry for completing a phase */
export function getPhaseCompleteLog(
  phase: PhaseConfig,
  correct: number,
  xpEarned: number
): Omit<SessionLog, 'id'> {
  const isPerfect = correct === QUESTIONS_PER_PHASE;
  return {
    title: isPerfect ? `${phase.name} — Perfect!` : `${phase.name} Phase Complete`,
    meta: `${correct}/${QUESTIONS_PER_PHASE} CORRECT${isPerfect ? ' — BONUS AWARDED' : ''}`,
    xp: `+${xpEarned} XP`,
    type: isPerfect ? 'success' : 'neutral',
  };
}

/** Total XP for a phase given correct answers */
export function calcPhaseXP(phase: PhaseConfig, correct: number): number {
  const base = correct * phase.xpPerCorrect;
  const bonus = correct === QUESTIONS_PER_PHASE ? phase.phaseBonus : 0;
  return base + bonus;
}

/** Grade label for a final session score */
export function getSessionGrade(totalCorrect: number, totalQuestions: number): { grade: string; color: string } {
  const pct = totalCorrect / totalQuestions;
  if (pct === 1)   return { grade: 'S', color: 'text-yellow-400' };
  if (pct >= 0.83) return { grade: 'A', color: 'text-primary' };
  if (pct >= 0.66) return { grade: 'B', color: 'text-secondary' };
  if (pct >= 0.5)  return { grade: 'C', color: 'text-tertiary' };
  return { grade: 'D', color: 'text-error' };
}

export function createInitialSession() {
  return {
    metrics: { ...INITIAL_METRICS } as TrainingMetrics,
    logs: [...INITIAL_SESSION_LOGS],
    correctCount: 0,
    incorrectCount: 0,
    skippedCount: 0,
  };
}
