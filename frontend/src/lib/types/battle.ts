export type BattleTier = 'normal' | 'elite' | 'lower-moon' | 'upper-moon';

export interface Battle {
  id: string;
  name: string;
  description: string;
  threatLevel: number;
  xpYield: number;
  requiredLevel: number;
  image: string;
  buttonText: string;
  bossName: string;
  bossTitle: string;
  unlocked?: boolean;
}

export interface QuizOption {
  id: number;
  form: string;
  name: string;
  correct: boolean;
}

export interface QuizScenario {
  id: string;
  tier: BattleTier;
  bossAction: string;
  question: string;
  options: QuizOption[];
}

export type ApiBattleListItem = {
  id: string;
  name: string;
  bossTitle: string;
  requiredLevel: number;
  victoryXp: number;
  maxPhases: number;
  unlocked: boolean;
  phases: {
    phaseNum: number;
    hpFloor: number;
    playerDmgPerWrong: number;
    bossDmgPerCorrect: number;
    dangerLabel: string;
  }[];
};
