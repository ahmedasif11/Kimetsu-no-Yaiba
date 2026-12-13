'use client';

/**
 * BATTLE ARENA
 * ─────────────────────────────────────────────────────────────────
 * Phase-gated combat loop. Each wrong answer deals HP damage; each
 * correct answer damages the boss and charges Spirit Energy.
 *
 * Stage machine:
 *   'active'           → answering questions, abilities available
 *   'phase-transition' → brief boss phase-change cutscene (auto-dismiss)
 *   'victory'          → boss defeated
 *   'defeated'         → player HP reached 0
 *
 * Backend integration:
 *   - Creates a battle session on mount
 *   - Records each action (question answered)
 *   - Completes the session on victory/defeat and syncs player stats
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import BattleBackground from './battle-ground';
import BattleHeader from './battle-header';
import CombatQuiz, { type QuizVerdict } from './combat-quiz';
import PlayerStats from './player-stats';

import { usePlayer } from '@/components/providers/player-provider';
import { battleApi, type BattleActionResult } from '@/lib/api';
import {
  BOSS_CONFIGS,
  mapApiBossConfig,
  createInitialBattleState,
  getBossPhaseConfig,
  createBattleLog,
  MAX_SPIRIT,
  VOLT_DASH_SPIRIT_COST,
  VOLT_DASH_COOLDOWN,
  VOLT_DASH_DAMAGE,
  SUN_BURST_SPIRIT_COST,
  SUN_BURST_COOLDOWN,
  SUN_BURST_DAMAGE,
  SUN_BURST_HEAL_PCT,
  SUN_BURST_UNLOCK_LEVEL,
  type BossConfig,
  type BattleState,
  type BattleLogEntry,
} from '@/lib/battle/battle-engine';
import type { BattleTier } from '@/lib/types/battle';
import { useBattleQuestions } from '@/lib/battle/use-battle-questions';
import { LAST_BATTLE_KEY } from '@/lib/battle/last-result';

// ── Hook: read ?id= from URL ───────────────────────────────────────
function useBattleId(): string {
  const searchParams = useSearchParams();
  return searchParams?.get('id') ?? 'normal';
}

export default function BattleArena() {
  const router = useRouter();
  const { player, updatePlayer, syncFromServer } = usePlayer();
  const battleId = useBattleId();
  const fallbackConfig = BOSS_CONFIGS[battleId] ?? BOSS_CONFIGS['normal'];

  const [bossConfig, setBossConfig] = useState<BossConfig>(fallbackConfig);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const { scenarios, loading: questionsLoading, error: questionsError } = useBattleQuestions(
    battleId as BattleTier
  );

  // ── Session tracking ───────────────────────────────────────────
  const sessionIdRef  = useRef<string | null>(null);
  const comboPeakRef  = useRef(0);
  const seqRef        = useRef(1);
  const actionLock    = useRef(false);
  const playerLevelRef = useRef(player.level);
  playerLevelRef.current = player.level;

  // ── State ──────────────────────────────────────────────────────
  const [bs, setBs] = useState<BattleState>(() =>
    createInitialBattleState(bossConfig, player.level)
  );
  const [logs, setLogs]   = useState<BattleLogEntry[]>([]);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [flashEffect, setFlashEffect] = useState(false);
  const [glitchEffect, setGlitchEffect] = useState(false);
  const [isAnswering, setIsAnswering]   = useState(false);
  const [verdict, setVerdict] = useState<QuizVerdict>(null);

  const sunBurstUnlocked = player.level >= SUN_BURST_UNLOCK_LEVEL;
  const currentScene = scenarios.length > 0
    ? scenarios[scenarioIdx % scenarios.length]
    : null;

  const addLog = useCallback((entry: Omit<BattleLogEntry, 'id'>) => {
    setLogs((prev) => [createBattleLog(entry), ...prev.slice(0, 19)]);
  }, []);

  // ── Create backend session and load boss config from DB ───────
  useEffect(() => {
    let cancelled = false;
    setSessionLoading(true);
    setSessionError(null);
    setBossConfig(fallbackConfig);

    battleApi
      .createSession(battleId)
      .then((res) => {
        if (cancelled) return;
        const data = res.data.data;
        sessionIdRef.current = data.sessionId;
        seqRef.current = 1;
        const raw = data.bossConfig as Parameters<typeof mapApiBossConfig>[0];
        if (raw?.id && raw?.phases?.length) {
          const cfg = mapApiBossConfig(raw);
          setBossConfig(cfg);
          setBs(createInitialBattleState(cfg, data.playerLevel ?? playerLevelRef.current));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSessionError(
            err?.response?.data?.message ?? 'Could not start battle session'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setSessionLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [battleId, fallbackConfig]);

  // ── Flash helper ───────────────────────────────────────────────
  const flash = useCallback(() => {
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 180);
  }, []);

  const actionError = (err: unknown, fallback: string) => {
    const response = (err as { response?: { data?: { message?: string; errors?: string[] } } })?.response?.data;
    const detail = response?.errors?.find((item) => item.includes(' '));
    return detail || response?.message || fallback;
  };

  const applyCombat = useCallback((data: BattleActionResult) => {
    if (data.combo > comboPeakRef.current) comboPeakRef.current = data.combo;
    const phaseTransition = data.stage === 'phase-transition';
    setBs((prev) => ({
      ...prev,
      stage: data.stage,
      bossHP: data.bossHp,
      playerHP: data.playerHp,
      maxPlayerHP: data.maxPlayerHp || prev.maxPlayerHP,
      spiritEnergy: data.spiritEnergy,
      combo: data.combo,
      round: data.round,
      voltDashCooldown: data.voltDashCooldown,
      sunBurstCooldown: data.sunBurstCooldown,
      bossPhaseNum: phaseTransition ? prev.bossPhaseNum : (data.phaseNum as 1 | 2 | 3),
      pendingPhaseNum: phaseTransition ? (data.phaseNum as 2 | 3) : null,
    }));
  }, []);

  // ── Handle answer — server owns hit resolution ────────────────
  const handleChoice = useCallback(
    async (optionId: number) => {
      if (bs.stage !== 'active' || isAnswering || actionLock.current || !currentScene || !sessionIdRef.current) {
        return;
      }
      actionLock.current = true;
      setIsAnswering(true);
      flash();

      try {
        const res = await battleApi.recordAction(sessionIdRef.current, {
          questionId: currentScene.id,
          selectedOptionId: optionId,
          seq: seqRef.current,
          phaseNum: bs.bossPhaseNum,
        });
        const data = res.data.data;
        seqRef.current = data.seq + 1;
        setVerdict({
          id: optionId,
          isCorrect: Boolean(data.isCorrect),
          revealName: data.reveal?.correctName ?? '',
        });
        if (!data.isCorrect) {
          setGlitchEffect(true);
          setTimeout(() => setGlitchEffect(false), 400);
        }
        applyCombat(data);
        if (data.stage === 'active' || data.stage === 'phase-transition') {
          setTimeout(() => {
            setVerdict(null);
            setScenarioIdx((i) => i + 1);
            setIsAnswering(false);
            actionLock.current = false;
          }, 1200);
        } else {
          setIsAnswering(false);
          actionLock.current = false;
        }
      } catch (err) {
        setIsAnswering(false);
        actionLock.current = false;
        toast.error(actionError(err, 'Strike could not be recorded'));
      }
    },
    [bs.stage, bs.bossPhaseNum, isAnswering, flash, currentScene, applyCombat]
  );

  const castAbility = useCallback(async (
    ability: 'volt_dash' | 'sun_burst',
    log: { text: string; sub: string }
  ) => {
    if (bs.stage !== 'active' || isAnswering || actionLock.current || !sessionIdRef.current) return;
    actionLock.current = true;
    setIsAnswering(true);
    try {
      const res = await battleApi.recordAction(sessionIdRef.current, {
        abilityUsed: ability,
        seq: seqRef.current,
      });
      const data = res.data.data;
      seqRef.current = data.seq + 1;
      addLog({ ...log, type: 'ability' });
      flash();
      applyCombat(data);
    } catch (err) {
      toast.error(actionError(err, 'Ability failed'));
    } finally {
      setIsAnswering(false);
      actionLock.current = false;
    }
  }, [bs.stage, isAnswering, addLog, flash, applyCombat]);

  const handleVoltDash = useCallback(() => {
    if (bs.spiritEnergy < VOLT_DASH_SPIRIT_COST || bs.voltDashCooldown > 0) return;
    castAbility('volt_dash', {
      text: 'VOLT DASH',
      sub: `-${VOLT_DASH_DAMAGE}% Boss HP · ${VOLT_DASH_COOLDOWN}-turn cooldown`,
    });
  }, [bs.spiritEnergy, bs.voltDashCooldown, castAbility]);

  const handleSunBurst = useCallback(() => {
    if (!sunBurstUnlocked || bs.spiritEnergy < SUN_BURST_SPIRIT_COST || bs.sunBurstCooldown > 0) return;
    const healAmt = Math.round(bs.maxPlayerHP * (SUN_BURST_HEAL_PCT / 100));
    castAbility('sun_burst', {
      text: 'SUN BURST ULTIMATE',
      sub: `-${SUN_BURST_DAMAGE}% Boss HP · +${healAmt} HP restored · ${SUN_BURST_COOLDOWN}-turn cooldown`,
    });
  }, [sunBurstUnlocked, bs.spiritEnergy, bs.sunBurstCooldown, bs.maxPlayerHP, castAbility]);

  // ── Phase transition auto-advance ─────────────────────────────
  const transitionHandledRef = useRef(false);
  useEffect(() => {
    if (bs.stage !== 'phase-transition' || transitionHandledRef.current) return;
    transitionHandledRef.current = true;

    const phaseNum = bs.pendingPhaseNum ?? 2;
    const phaseConfig = getBossPhaseConfig(phaseNum, bossConfig);
    toast.warning(`${bossConfig.name} enters Phase ${phaseNum}: ${phaseConfig.dangerLabel}`, { duration: 2200 });

    const timer = setTimeout(() => {
      setBs((prev) => ({
        ...prev,
        stage: 'active',
        bossPhaseNum: phaseNum,
        pendingPhaseNum: null,
      }));
      transitionHandledRef.current = false;
    }, 2500);

    return () => clearTimeout(timer);
  }, [bs.stage, bs.pendingPhaseNum, bossConfig]);

  // ── Victory / Defeat side-effects ─────────────────────────────
  const endHandledRef = useRef(false);
  useEffect(() => {
    if (endHandledRef.current) return;
    if (bs.stage !== 'victory' && bs.stage !== 'defeated') return;
    endHandledRef.current = true;

    const outcome    = bs.stage === 'victory' ? 'victory' : 'defeated';
    const bossHpFinal   = bs.bossHP;
    const playerHpFinal = bs.playerHP;
    const comboPeak     = comboPeakRef.current;

    const persistResult = async () => {
      if (!sessionIdRef.current) {
        syncFromServer();
        return;
      }
      let lastError: unknown = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const res = await battleApi.completeSession(sessionIdRef.current, outcome, {
            bossHpFinal,
            playerHpFinal,
            comboPeak,
          });
          return res;
        } catch (err) {
          lastError = err;
          await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
        }
      }
      throw lastError ?? new Error('Could not save the battle');
    };

    if (!sessionIdRef.current) {
      toast.error('This fight was not recorded.');
      router.push('/battle');
      return;
    }

    persistResult()
      .then((res) => {
        if (!res) {
          router.push('/battle');
          return;
        }
        const payload = res.data?.data;
        const updated = payload?.updatedPlayer;
        const awarded = payload?.outcome === 'victory';
        if (updated) {
          updatePlayer({
            level:           updated.level,
            xp:              updated.xp,
            xpInLevel:       updated.xpInLevel ?? 0,
            xpToNextLevel:   updated.xpToNextLevel,
            rank:            updated.rank,
            rankNumeric:     updated.rankNumeric,
            demonsSlain:     updated.demonsSlain,
            duelsWon:        updated.duelsWon,
            missionsCleared: updated.missionsCleared,
            totalBattles:    updated.totalBattles,
          });
        }
        if (awarded) {
          sessionStorage.setItem(LAST_BATTLE_KEY, JSON.stringify({
            xpEarned: payload.xpEarned,
            rank: updated?.rank ?? '',
            level: updated?.level ?? 1,
            bossName: bossConfig.name,
          }));
          addLog({ text: 'VICTORY', sub: `+${payload.xpEarned} XP`, type: 'success' });
          toast.success(`Victory recorded. +${payload.xpEarned} XP`, { duration: 2000 });
          router.push('/battle/victory');
          return;
        }
        addLog({ text: 'DEFEATED', sub: 'The record awards no XP', type: 'error' });
        toast.error('Defeated — the record awards no XP', { duration: 2000 });
        router.push('/battle');
      })
      .catch(() => {
        toast.error('The fight could not be recorded.');
        syncFromServer();
        router.push('/battle');
      });
  }, [bs.stage, bs.bossHP, bs.playerHP, bossConfig, router, addLog, updatePlayer, syncFromServer]);

  // ── Derived flags ──────────────────────────────────────────────
  const canVoltDash = bs.spiritEnergy >= VOLT_DASH_SPIRIT_COST && bs.voltDashCooldown === 0 && bs.stage === 'active';
  const canSunBurst = bs.spiritEnergy >= SUN_BURST_SPIRIT_COST && bs.sunBurstCooldown === 0 && sunBurstUnlocked && bs.stage === 'active';

  const currentPhaseConfig = getBossPhaseConfig(bs.bossPhaseNum, bossConfig);

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <BattleBackground />

      {/* Flash hit effect */}
      {flashEffect && (
        <div className="fixed inset-0 bg-white z-[100] pointer-events-none" style={{ opacity: 0.7 }} />
      )}

      {/* Phase transition overlay */}
      {bs.stage === 'phase-transition' && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 backdrop-blur-md pointer-events-none">
          <div className="text-center animate-in fade-in zoom-in duration-500">
            <p className="font-label-sm text-[11px] text-error uppercase tracking-[0.5em] mb-2 animate-pulse">
              Phase {bs.pendingPhaseNum} Activated
            </p>
            <h2 className="font-display-xl text-5xl text-primary uppercase tracking-widest drop-shadow-[0_0_20px_var(--glow-color)]">
              {bossConfig.name}
            </h2>
            <p className="font-label-sm text-error/80 text-sm uppercase tracking-[0.4em] mt-3">
              {bs.pendingPhaseNum === 2 ? getBossPhaseConfig(2, bossConfig).dangerLabel : getBossPhaseConfig(3, bossConfig).dangerLabel}
            </p>
          </div>
        </div>
      )}

      {(bs.stage === 'victory' || bs.stage === 'defeated') && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 backdrop-blur-md">
          <div className="text-center animate-in fade-in zoom-in duration-500">
            <h2 className="font-display-xl text-5xl text-primary uppercase tracking-widest">
              Recording
            </h2>
            <p className="font-label-sm text-on-surface-variant mt-4 tracking-widest uppercase">
              Scoring the hits the server stored
            </p>
          </div>
        </div>
      )}

      <div
        className={`relative z-10 flex flex-col px-margin-desktop max-w-6xl mx-auto justify-between h-full min-h-full py-6 gap-4 ${glitchEffect ? 'glitch-active' : ''}`}
        style={{ minHeight: 0 }}
      >
        {/* Boss HUD */}
        <BattleHeader
          bossConfig={bossConfig}
          bossHP={bs.bossHP}
          bossPhaseNum={bs.bossPhaseNum}
          dangerLabel={currentPhaseConfig.dangerLabel}
        />

        {/* Combat area */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center flex-1 gap-6">

          {/* Combo + quiz */}
          <div className="flex flex-col items-center w-full max-w-2xl gap-3">
            {/* Combo streak */}
            <div className="w-full flex justify-end pr-2">
              <div>
                <p className="font-label-sm text-primary uppercase tracking-widest text-[8px] text-right">Combo Streak</p>
                <h2 className="font-display-xl text-4xl combo-glow text-primary italic leading-none text-right">
                  {bs.combo}<span className="text-xl ml-0.5 font-black uppercase">x</span>
                </h2>
                <div
                  className="h-px w-full bg-primary mt-0.5 origin-right transition-transform duration-300 shadow-[0_0_8px_var(--glow-color)]"
                  style={{ transform: `scaleX(${Math.min(bs.combo / 20, 1)})` }}
                />
              </div>
            </div>

            {sessionLoading || questionsLoading ? (
              <div className="glass-panel p-12 text-center w-full">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="font-label-sm text-on-surface-variant uppercase tracking-widest text-[10px]">
                  Loading combat scenarios…
                </p>
              </div>
            ) : sessionError || questionsError || !currentScene ? (
              <div className="glass-panel p-8 border-l-4 border-error w-full">
                <p className="font-label-sm text-error uppercase tracking-widest text-[10px] mb-2">
                  Could not load battle
                </p>
                <p className="text-on-surface-variant text-sm mb-4">
                  {sessionError ?? questionsError ?? 'No questions available for this tier.'}
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/battle')}
                  className="text-primary font-label-sm uppercase tracking-widest text-[10px] hover:underline"
                >
                  Return to trial select
                </button>
              </div>
            ) : (
              <CombatQuiz
                key={scenarioIdx}
                scene={currentScene}
                onChoice={handleChoice}
                isTransitioning={isAnswering || bs.stage !== 'active'}
                verdict={verdict}
              />
            )}
          </div>

          {/* Battle log — right side on desktop */}
          {logs.length > 0 && (
            <div className="hidden lg:flex flex-col w-64 flex-shrink-0 gap-1 max-h-72 overflow-hidden">
              <p className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest mb-1">Battle Log</p>
              {logs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className={`px-3 py-2 border-l-2 text-[9px] ${
                    log.type === 'success' ? 'border-primary bg-primary/5 text-primary' :
                    log.type === 'error'   ? 'border-error bg-error/5 text-error' :
                    log.type === 'ability' ? 'border-secondary bg-secondary/5 text-secondary' :
                    'border-outline/20 text-on-surface-variant'
                  }`}
                >
                  <p className="font-bold font-label-sm uppercase">{log.text}</p>
                  <p className="opacity-70">{log.sub}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Player HUD + abilities */}
        <PlayerStats
          player={player}
          playerHP={bs.playerHP}
          maxPlayerHP={bs.maxPlayerHP}
          spiritEnergy={bs.spiritEnergy}
          maxSpirit={MAX_SPIRIT}
          voltDashCooldown={bs.voltDashCooldown}
          sunBurstCooldown={bs.sunBurstCooldown}
          canVoltDash={canVoltDash}
          canSunBurst={canSunBurst}
          sunBurstUnlocked={sunBurstUnlocked}
          onVoltDash={handleVoltDash}
          onSunBurst={handleSunBurst}
        />
      </div>
    </>
  );
}
