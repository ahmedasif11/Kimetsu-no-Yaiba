/**
 * BATTLE ENGINE
 * ─────────────────────────────────────────────────────────────────
 * Types, boss configs, and pure logic for the battle system.
 * No side effects — easy to swap with real API data.
 *
 * API integration (uncomment when backend is ready):
 *   // import { useGetBossConfig } from '@/api-client';
 *   // import { useCreateBattleSession } from '@/api-client';
 *   // import { useSubmitBattleAction } from '@/api-client';
 */

// ── Types ──────────────────────────────────────────────────────────

export interface BossPhaseConfig {
  phaseNum: 1 | 2 | 3;
  hpFloor: number;          // boss HP% at which this phase ends
  playerDmgPerWrong: number; // HP taken from player per wrong answer
  bossDmgPerCorrect: number; // % HP removed from boss per correct answer
  dangerLabel: string;
}

export interface BossConfig {
  id: string;
  name: string;
  title: string;
  requiredLevel: number;
  maxPhases: 1 | 2 | 3;
  victoryXP: number;
  phases: BossPhaseConfig[];
}

export type BattleStage = 'active' | 'phase-transition' | 'victory' | 'defeated';

export interface BattleState {
  stage: BattleStage;
  bossPhaseNum: 1 | 2 | 3;
  bossHP: number;            // 0–100
  playerHP: number;
  maxPlayerHP: number;
  spiritEnergy: number;      // 0–6 segments
  combo: number;
  round: number;             // increments each answered question
  voltDashCooldown: number;  // turns remaining until next use
  sunBurstCooldown: number;
  pendingPhaseNum: 2 | 3 | null; // set during phase-transition
}

export interface BattleLogEntry {
  id: string;
  text: string;
  sub: string;
  type: 'success' | 'error' | 'neutral' | 'ability';
}

// ── Constants ──────────────────────────────────────────────────────

export const MAX_SPIRIT = 6;

/** Volt Dash: quick strike — costs 2 spirit, 3-turn cooldown */
export const VOLT_DASH_SPIRIT_COST = 2;
export const VOLT_DASH_COOLDOWN    = 3;
export const VOLT_DASH_DAMAGE      = 15; // % boss HP

/** Sun Burst: ultimate art — costs full spirit, 8-turn cooldown, Lv3 unlock */
export const SUN_BURST_SPIRIT_COST  = 6; // requires full bar
export const SUN_BURST_COOLDOWN     = 8;
export const SUN_BURST_DAMAGE       = 25; // % boss HP
export const SUN_BURST_HEAL_PCT     = 15; // % of maxHP restored
export const SUN_BURST_UNLOCK_LEVEL = 3;

// ── Boss config from API ───────────────────────────────────────────

/** Maps `bossConfig` from POST /battles/sessions to the arena engine shape. */
export function mapApiBossConfig(raw: {
  id: string;
  name: string;
  title: string;
  requiredLevel: number;
  maxPhases: number;
  victoryXp: number;
  phases: {
    phaseNum: number;
    hpFloor: number;
    playerDmgPerWrong: number;
    bossDmgPerCorrect: number;
    dangerLabel: string;
  }[];
}): BossConfig {
  return {
    id: raw.id,
    name: raw.name,
    title: raw.title,
    requiredLevel: raw.requiredLevel,
    maxPhases: raw.maxPhases as 1 | 2 | 3,
    victoryXP: raw.victoryXp,
    phases: raw.phases.map((p) => ({
      phaseNum: p.phaseNum as 1 | 2 | 3,
      hpFloor: p.hpFloor,
      playerDmgPerWrong: p.playerDmgPerWrong,
      bossDmgPerCorrect: p.bossDmgPerCorrect,
      dangerLabel: p.dangerLabel,
    })),
  };
}

/** Fallback when session API is unavailable (should match seeded DB defaults). */
export const BOSS_CONFIGS: Record<string, BossConfig> = {
  normal: {
    id: 'normal',
    name: 'HAND DEMON',
    title: 'Blood Fiend',
    requiredLevel: 1,
    maxPhases: 1,
    victoryXP: 300,
    phases: [
      { phaseNum: 1, hpFloor: 0,  playerDmgPerWrong: 100, bossDmgPerCorrect: 20, dangerLabel: 'HUNTING PHASE' },
    ],
  },
  elite: {
    id: 'elite',
    name: 'RUI',
    title: 'Lower Moon Five',
    requiredLevel: 3,
    maxPhases: 2,
    victoryXP: 500,
    phases: [
      { phaseNum: 1, hpFloor: 45, playerDmgPerWrong: 120, bossDmgPerCorrect: 14, dangerLabel: 'WEB FORMATION' },
      { phaseNum: 2, hpFloor: 0,  playerDmgPerWrong: 180, bossDmgPerCorrect: 11, dangerLabel: 'BLOOD DEMON ART' },
    ],
  },
  'lower-moon': {
    id: 'lower-moon',
    name: 'ENMU',
    title: 'Lower Moon One',
    requiredLevel: 5,
    maxPhases: 2,
    victoryXP: 800,
    phases: [
      { phaseNum: 1, hpFloor: 40, playerDmgPerWrong: 140, bossDmgPerCorrect: 12, dangerLabel: 'DREAM ENCHANTMENT' },
      { phaseNum: 2, hpFloor: 0,  playerDmgPerWrong: 200, bossDmgPerCorrect: 9,  dangerLabel: 'INFINITE DREAM' },
    ],
  },
  'upper-moon': {
    id: 'upper-moon',
    name: 'AKAZA',
    title: 'Upper Moon Three',
    requiredLevel: 8,
    maxPhases: 3,
    victoryXP: 1200,
    phases: [
      { phaseNum: 1, hpFloor: 60, playerDmgPerWrong: 150, bossDmgPerCorrect: 10, dangerLabel: 'COMPASS NEEDLE' },
      { phaseNum: 2, hpFloor: 30, playerDmgPerWrong: 200, bossDmgPerCorrect: 8,  dangerLabel: 'DESTRUCTIVE DEATH' },
      { phaseNum: 3, hpFloor: 0,  playerDmgPerWrong: 260, bossDmgPerCorrect: 6,  dangerLabel: 'ANNIHILATION TYPE' },
    ],
  },
};

// ── Pure helpers ───────────────────────────────────────────────────

/** Player max HP scales with level: 800 + 100 per level */
export function getPlayerMaxHP(level: number): number {
  return 800 + level * 100;
}

/** Which phase the boss is in based on current HP */
export function getBossPhaseNum(
  bossHP: number,
  config: BossConfig
): 1 | 2 | 3 {
  // Walk phases in reverse order; first one whose hpFloor < bossHP wins
  for (let i = config.phases.length - 1; i >= 0; i--) {
    if (bossHP > config.phases[i].hpFloor) {
      return config.phases[i].phaseNum;
    }
  }
  return config.phases[config.phases.length - 1].phaseNum;
}

/** Get a phase config object from bossPhaseNum */
export function getBossPhaseConfig(
  phaseNum: 1 | 2 | 3,
  config: BossConfig
): BossPhaseConfig {
  return config.phases.find((p) => p.phaseNum === phaseNum) ?? config.phases[0];
}

/** Build the initial battle state */
export function createInitialBattleState(
  config: BossConfig,
  playerLevel: number
): BattleState {
  const maxHP = getPlayerMaxHP(playerLevel);
  return {
    stage: 'active',
    bossPhaseNum: 1,
    bossHP: 100,
    playerHP: maxHP,
    maxPlayerHP: maxHP,
    spiritEnergy: 0,
    combo: 0,
    round: 0,
    voltDashCooldown: 0,
    sunBurstCooldown: 0,
    pendingPhaseNum: null,
  };
}

/** Create a unique log entry */
export function createBattleLog(
  partial: Omit<BattleLogEntry, 'id'>
): BattleLogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...partial,
  };
}
