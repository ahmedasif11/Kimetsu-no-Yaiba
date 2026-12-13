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
import { battleApi } from '@/lib/api';
import {
  BOSS_CONFIGS,
  mapApiBossConfig,
  createInitialBattleState,
  getBossPhaseNum,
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
        const raw = data.bossConfig as Parameters<typeof mapApiBossConfig>[0];
        if (raw?.id && raw?.phases?.length) {
          const cfg = mapApiBossConfig(raw);
          setBossConfig(cfg);
          setBs(createInitialBattleState(cfg, data.playerLevel ?? player.level));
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
  }, [battleId, player.level, fallbackConfig]);

  // ── Flash helper ───────────────────────────────────────────────
  const flash = useCallback(() => {
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 180);
  }, []);

  // ── Handle answer — the server grades the option ─────────────
  const handleChoice = useCallback(
    async (optionId: number) => {
      if (bs.stage !== 'active' || isAnswering || !currentScene || !sessionIdRef.current) return;
      setIsAnswering(true);
      flash();

      let isCorrect = false;
      let revealName = '';
      try {
        const res = await battleApi.recordAction(sessionIdRef.current, {
          questionId: currentScene.id,
          selectedOptionId: optionId,
          bossHp: bs.bossHP,
          playerHp: bs.playerHP,
          phaseNum: bs.bossPhaseNum,
        });
        isCorrect = Boolean(res.data?.data?.isCorrect);
        revealName = res.data?.data?.reveal?.correctName ?? '';
      } catch {
        toast.error('The corps could not record that strike.');
        setIsAnswering(false);
        return;
      }

      setVerdict({ id: optionId, isCorrect, revealName });
      if (!isCorrect) {
        setGlitchEffect(true);
        setTimeout(() => setGlitchEffect(false), 400);
      }

      setBs((prev) => {
        if (prev.stage !== 'active') return prev;
        const phase = getBossPhaseConfig(prev.bossPhaseNum, bossConfig);
        let newBossHP = prev.bossHP;
        let newPlayerHP = prev.playerHP;
        let newSpirit = prev.spiritEnergy;
        let newCombo = prev.combo;

        if (isCorrect) {
          newBossHP = Math.max(0, newBossHP - phase.bossDmgPerCorrect);
          newSpirit = Math.min(MAX_SPIRIT, newSpirit + 1);
          newCombo = newCombo + 1;
        } else {
          newPlayerHP = Math.max(0, newPlayerHP - phase.playerDmgPerWrong);
          newSpirit = Math.max(0, newSpirit - 1);
          newCombo = 0;
        }

        if (newCombo > comboPeakRef.current) comboPeakRef.current = newCombo;

        const newVoltCD = Math.max(0, prev.voltDashCooldown - 1);
        const newSunCD = Math.max(0, prev.sunBurstCooldown - 1);
        const newRound = prev.round + 1;

        if (newPlayerHP <= 0) {
          return { ...prev, stage: 'defeated', playerHP: 0, spiritEnergy: 0, combo: 0, round: newRound, voltDashCooldown: newVoltCD, sunBurstCooldown: newSunCD };
        }
        if (newBossHP <= 0) {
          return { ...prev, stage: 'victory', bossHP: 0, spiritEnergy: newSpirit, combo: newCombo, round: newRound, voltDashCooldown: newVoltCD, sunBurstCooldown: newSunCD };
        }

        const nextPhaseNum = getBossPhaseNum(newBossHP, bossConfig);
        if (nextPhaseNum > prev.bossPhaseNum) {
          return {
            ...prev,
            stage: 'phase-transition',
            bossPhaseNum: prev.bossPhaseNum,
            bossHP: newBossHP,
            playerHP: newPlayerHP,
            spiritEnergy: newSpirit,
            combo: newCombo,
            round: newRound,
            voltDashCooldown: newVoltCD,
            sunBurstCooldown: newSunCD,
            pendingPhaseNum: nextPhaseNum as 2 | 3,
          };
        }

        return {
          ...prev,
          bossHP: newBossHP,
          playerHP: newPlayerHP,
          spiritEnergy: newSpirit,
          combo: newCombo,
          round: newRound,
          voltDashCooldown: newVoltCD,
          sunBurstCooldown: newSunCD,
        };
      });

      setTimeout(() => {
        setVerdict(null);
        setScenarioIdx((i) => i + 1);
        setIsAnswering(false);
      }, 1200);
    },
    [bs.stage, bs.bossHP, bs.playerHP, bs.bossPhaseNum, isAnswering, bossConfig, flash, currentScene]
  );

  // ── Volt Dash — recorded before the HP change, so a killing blow is saved ──
  const handleVoltDash = useCallback(async () => {
    if (!sessionIdRef.current || bs.stage !== 'active') return;
    if (bs.spiritEnergy < VOLT_DASH_SPIRIT_COST || bs.voltDashCooldown > 0) return;

    const newBossHP = Math.max(0, bs.bossHP - VOLT_DASH_DAMAGE);
    const newSpirit = bs.spiritEnergy - VOLT_DASH_SPIRIT_COST;
    try {
      await battleApi.recordAction(sessionIdRef.current, {
        abilityUsed: 'volt_dash',
        bossHp: newBossHP,
        playerHp: bs.playerHP,
        phaseNum: bs.bossPhaseNum,
      });
    } catch {
      toast.error('Volt Dash was not recorded.');
      return;
    }

    addLog({ text: 'VOLT DASH', sub: `-${VOLT_DASH_DAMAGE}% Boss HP · ${VOLT_DASH_COOLDOWN}-turn cooldown`, type: 'ability' });
    flash();
    setBs((prev) => {
      if (prev.stage !== 'active') return prev;
      if (newBossHP <= 0) {
        return { ...prev, stage: 'victory', bossHP: 0, spiritEnergy: newSpirit, voltDashCooldown: VOLT_DASH_COOLDOWN };
      }
      const nextPhaseNum = getBossPhaseNum(newBossHP, bossConfig);
      if (nextPhaseNum > prev.bossPhaseNum) {
        return { ...prev, stage: 'phase-transition', bossHP: newBossHP, spiritEnergy: newSpirit, voltDashCooldown: VOLT_DASH_COOLDOWN, pendingPhaseNum: nextPhaseNum as 2 | 3 };
      }
      return { ...prev, bossHP: newBossHP, spiritEnergy: newSpirit, voltDashCooldown: VOLT_DASH_COOLDOWN };
    });
  }, [addLog, bossConfig, bs, flash]);

  // ── Sun Burst ──────────────────────────────────────────────────
  const handleSunBurst = useCallback(async () => {
    if (!sessionIdRef.current || bs.stage !== 'active' || !sunBurstUnlocked) return;
    if (bs.spiritEnergy < SUN_BURST_SPIRIT_COST || bs.sunBurstCooldown > 0) return;

    const newBossHP = Math.max(0, bs.bossHP - SUN_BURST_DAMAGE);
    const healAmt = Math.round(bs.maxPlayerHP * (SUN_BURST_HEAL_PCT / 100));
    const newPlayerHP = Math.min(bs.maxPlayerHP, bs.playerHP + healAmt);
    try {
      await battleApi.recordAction(sessionIdRef.current, {
        abilityUsed: 'sun_burst',
        bossHp: newBossHP,
        playerHp: newPlayerHP,
        phaseNum: bs.bossPhaseNum,
      });
    } catch {
      toast.error('Sun Burst was not recorded.');
      return;
    }

    addLog({ text: 'SUN BURST ULTIMATE', sub: `-${SUN_BURST_DAMAGE}% Boss HP · +${healAmt} HP restored · ${SUN_BURST_COOLDOWN}-turn cooldown`, type: 'ability' });
    flash();
    setBs((prev) => {
      if (prev.stage !== 'active') return prev;
      if (newBossHP <= 0) {
        return { ...prev, stage: 'victory', bossHP: 0, playerHP: newPlayerHP, spiritEnergy: 0, combo: prev.combo + 5, sunBurstCooldown: SUN_BURST_COOLDOWN };
      }
      const nextPhaseNum = getBossPhaseNum(newBossHP, bossConfig);
      if (nextPhaseNum > prev.bossPhaseNum) {
        return { ...prev, stage: 'phase-transition', bossHP: newBossHP, playerHP: newPlayerHP, spiritEnergy: 0, combo: prev.combo + 5, sunBurstCooldown: SUN_BURST_COOLDOWN, pendingPhaseNum: nextPhaseNum as 2 | 3 };
      }
      return { ...prev, bossHP: newBossHP, playerHP: newPlayerHP, spiritEnergy: 0, combo: prev.combo + 5, sunBurstCooldown: SUN_BURST_COOLDOWN };
    });
  }, [addLog, bossConfig, bs, flash, sunBurstUnlocked]);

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

    if (outcome === 'victory') {
      addLog({ text: 'VICTORY', sub: 'The corps is recording the hunt', type: 'success' });
    } else {
      addLog({ text: 'DEFEATED', sub: 'Retreating to command…', type: 'error' });
    }

    // Persist session to backend and sync player stats
    if (sessionIdRef.current) {
      battleApi.completeSession(sessionIdRef.current, outcome, {
        bossHpFinal,
        playerHpFinal,
        comboPeak,
      })
        .then((res) => {
          const result = res.data?.data;
          const updated = result?.updatedPlayer;
          if (result?.outcome === 'victory') {
            toast.success(`Victory recorded. +${result.xpEarned} XP`, { duration: 2000 });
          } else {
            toast.error('Defeated — the record awards no XP', { duration: 2000 });
          }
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
        })
        .catch(() => {
          // Stats will sync on next page load via syncFromServer
          syncFromServer();
        });
    } else {
      // Session never created — at minimum sync stats
      syncFromServer();
    }

    const delay = outcome === 'victory' ? 2200 : 2500;
    const dest  = outcome === 'victory' ? '/battle/victory' : '/battle';
    setTimeout(() => router.push(dest), delay);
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

      {/* Victory overlay */}
      {bs.stage === 'victory' && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="text-center animate-in fade-in zoom-in duration-500">
            <h2 className="font-display-xl text-6xl text-primary uppercase tracking-widest drop-shadow-[0_0_30px_var(--glow-color)]">
              VICTORY
            </h2>
            <p className="font-label-sm text-secondary mt-4 tracking-widest uppercase">
              The corps is recording the hunt…
            </p>
          </div>
        </div>
      )}

      {/* Defeated overlay */}
      {bs.stage === 'defeated' && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="text-center animate-in fade-in zoom-in duration-500">
            <h2 className="font-display-xl text-6xl text-error uppercase tracking-widest">DEFEATED</h2>
            <p className="font-label-sm text-on-surface-variant mt-4 tracking-widest uppercase">Retreating to command…</p>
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
