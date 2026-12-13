import { DEFAULT_AVATAR_URL } from '@/lib/constants/assets';

export interface PlayerProfile {
  id: string;
  slayerName: string;
  title: string;
  affiliation: string;
  rank: string;
  rankNumeric: number;
  level: number;
  xp: number;
  xpInLevel: number;
  xpToNextLevel: number;
  spiritEnergy: number;
  maxSpiritEnergy: number;
  breathingStyle: 'flame' | 'water' | 'sun';
  avatarUrl: string;
  bannerUrl: string;
  demonsSlain: number;
  duelsWon: number;
  missionsCleared: number;
  totalBattles: number;
  breathingMastery: number;
  concentration: number;
  vitalityLevel: number;
  legendaryFeat: { title: string; description: string };
}

export const SLAYER_RANKS: Record<number, { rank: string; rankNumeric: number }> = {
  1:  { rank: 'Mizunoto',   rankNumeric: 1 },
  2:  { rank: 'Mizunoe',    rankNumeric: 2 },
  3:  { rank: 'Kanoto',     rankNumeric: 3 },
  4:  { rank: 'Kanoe',      rankNumeric: 4 },
  5:  { rank: 'Tsuchinoto', rankNumeric: 5 },
  6:  { rank: 'Tsuchinoe',  rankNumeric: 6 },
  7:  { rank: 'Hinoto',     rankNumeric: 7 },
  8:  { rank: 'Hinoe',      rankNumeric: 8 },
  9:  { rank: 'Kinoto',     rankNumeric: 9 },
  10: { rank: 'Hashira',    rankNumeric: 10 },
};

export const AVATAR_OPTIONS = [DEFAULT_AVATAR_URL];

export const DEFAULT_PLAYER: PlayerProfile = {
  id: '',
  slayerName: 'SLAYER',
  title: 'Recruit',
  affiliation: 'The Demon Slayer Corps',
  rank: 'Mizunoto',
  rankNumeric: 1,
  level: 1,
  xp: 0,
  xpInLevel: 0,
  xpToNextLevel: 500,
  spiritEnergy: 100,
  maxSpiritEnergy: 100,
  breathingStyle: 'flame',
  avatarUrl: DEFAULT_AVATAR_URL,
  bannerUrl: DEFAULT_AVATAR_URL,
  demonsSlain: 0,
  duelsWon: 0,
  missionsCleared: 0,
  totalBattles: 0,
  breathingMastery: 10,
  concentration: 10,
  vitalityLevel: 20,
  legendaryFeat: {
    title: 'FIRST BREATH',
    description: 'Complete your first training session.',
  },
};
