import type { TrainingQuestion } from '@/lib/types/dojo';
import type { TrainingQuestion as ApiTrainingQuestion } from '@/lib/api';

function inferPhaseNum(bossAction: string, index: number): 1 | 2 | 3 {
  const match = bossAction.match(/phase\s*(\d)/i);
  if (match) return Math.min(3, Math.max(1, Number(match[1]))) as 1 | 2 | 3;
  if (bossAction.toLowerCase().includes('refinement')) return 2;
  if (bossAction.toLowerCase().includes('mastery')) return 3;
  return (Math.floor(index / 2) + 1) as 1 | 2 | 3;
}

function inferPhaseLabel(phaseNum: 1 | 2 | 3): string {
  if (phaseNum === 1) return 'Foundation';
  if (phaseNum === 2) return 'Refinement';
  return 'Mastery';
}

export function mapApiToTrainingQuestion(
  q: ApiTrainingQuestion,
  index: number
): TrainingQuestion {
  const phaseNum = inferPhaseNum(q.bossAction ?? '', index);
  const correct = q.options.find((o) => o.correct);

  return {
    id: q.id,
    phaseNum,
    phase: inferPhaseLabel(phaseNum),
    title: q.bossAction ?? `Technique ${index + 1}`,
    text: q.question,
    options: q.options.map((o) => ({
      id: String(o.id),
      text: `${o.form}: ${o.name}`,
    })),
    correct: correct ? String(correct.id) : '',
  };
}

export function groupQuestionsByPhase(questions: TrainingQuestion[]) {
  const byPhase: Record<1 | 2 | 3, TrainingQuestion[]> = { 1: [], 2: [], 3: [] };
  for (const q of questions) {
    byPhase[q.phaseNum].push(q);
  }
  return byPhase;
}
