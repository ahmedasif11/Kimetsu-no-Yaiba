import type { BattleTier, QuizScenario } from '@/lib/types/battle';
import type { QuizQuestion } from '@/lib/api';

const BOSS_ACTIONS = [
  'The demon lunges forward',
  'Claws rake from above',
  'Demon enters regeneration',
  'Dark miasma released',
  'Phantom step — left flank',
  'Blood whip incoming',
];

function pickBossAction(idx: number): string {
  return BOSS_ACTIONS[idx % BOSS_ACTIONS.length];
}

export function mapApiToScenario(q: QuizQuestion, idx: number): QuizScenario {
  return {
    id: q.id ?? `q-${idx}`,
    tier: (q.tier as BattleTier) ?? 'normal',
    bossAction: q.bossAction ?? pickBossAction(idx),
    question: q.question,
    options: q.options.map((opt) => ({
      id: opt.id,
      form: opt.form,
      name: opt.name,
      // The server decides correctness when the strike is recorded.
      correct: false,
    })),
  };
}
