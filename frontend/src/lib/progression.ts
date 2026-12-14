import { SLAYER_RANKS } from '@/lib/types/player';

/** Keep this curve identical to backend/app/utils/helpers.py */
const XP_MULTIPLIER = 1.4;
const BASE_XP_TO_LEVEL = 500;

export function xpForLevel(level: number): number {
  return Math.floor(BASE_XP_TO_LEVEL * XP_MULTIPLIER ** (level - 1));
}

export function progressFromTotalXp(currentXp: number) {
  const xp = Math.max(0, Math.floor(currentXp));
  let level = 1;
  let accumulated = 0;

  while (level < 10) {
    const needed = xpForLevel(level);
    if (accumulated + needed > xp) break;
    accumulated += needed;
    level += 1;
  }

  const rankInfo = SLAYER_RANKS[level] ?? SLAYER_RANKS[10];
  return {
    level,
    xp,
    xpInLevel: xp - accumulated,
    xpToNextLevel: level < 10 ? xpForLevel(level) : 0,
    rank: rankInfo.rank,
    rankNumeric: rankInfo.rankNumeric,
  };
}

export function levelProgressPercent(xpInLevel: number, xpToNextLevel: number): number {
  if (xpToNextLevel <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round((xpInLevel / xpToNextLevel) * 100)));
}
