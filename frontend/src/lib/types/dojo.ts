export interface TrainingOption {
  id: string;
  text: string;
}

export interface TrainingQuestion {
  id: string;
  title: string;
  text: string;
  lesson?: string;
  options: TrainingOption[];
  /** Empty until the server grades the answer. */
  correct: string;
  phase: string;
  phaseNum: 1 | 2 | 3;
}

export interface SessionLog {
  id: string;
  title: string;
  meta: string;
  xp: string;
  type: 'success' | 'error' | 'neutral';
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  type: string;
  color: 'primary' | 'secondary' | 'tertiary';
  buttonText: string;
  image: string;
  href: string;
}

export interface MasteryUnlock {
  id: string;
  name: string;
  icon: string;
  requiredRank: number;
  unlocked?: boolean;
}

export const PHASE_PASS_RATIO = 0.5;

export const INITIAL_METRICS = {
  precision: 0,
  hr: 60,
  spirit: 20,
} as const;

export const INITIAL_SESSION_LOGS: SessionLog[] = [
  {
    id: 'init-1',
    title: 'Session Initialized',
    meta: 'AWAITING FIRST TECHNIQUE',
    xp: '0 XP',
    type: 'neutral',
  },
];

export function getPassThreshold(questionCount: number): number {
  return Math.ceil(questionCount * PHASE_PASS_RATIO);
}

export function isSessionPassed(correctCount: number, questionCount: number): boolean {
  return correctCount >= getPassThreshold(questionCount);
}
