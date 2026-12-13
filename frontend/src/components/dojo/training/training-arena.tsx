'use client';

/**
 * TRAINING ARENA
 * ─────────────────────────────────────────────────────────────────
 * Phase-based training session: 3 phases × 2 questions each.
 *
 * Stage machine:
 *   'active'          → answering questions in the current phase
 *   'phase-complete'  → inter-phase summary card
 *   'session-complete'→ full session results + Unleash button
 *   'unleashed'       → mastery animation, then auto-reset
 *
 * Backend integration:
 *   - Creates a training session on mount
 *   - Submits each answer to the backend (fire-and-forget)
 *   - Completes the session at the end and syncs updated player stats
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import TrainingQuiz from './training-quiz';
import TrainingMetricsPanel from './training-metrics';
import TrainingLog from './training-log';
import TrainingSlider from './training-slider';
import ParticleCanvas from './particle-canvas';
import { useTheme } from '@/components/shared/theme-provider';
import { usePlayer } from '@/components/providers/player-provider';
import { toast } from 'sonner';
import { trainingApi } from '@/lib/api';
import { useTrainingQuestions } from '@/lib/dojo/use-training-questions';
import {
  QUESTIONS_PER_PHASE,
  createInitialSession,
  createLogEntry,
  getCorrectAnswerFeedback,
  getIncorrectAnswerFeedback,
  getSkipFeedback,
  getPhaseCompleteLog,
  getSessionGrade,
  calcPhaseXP,
  updateMetrics,
  type QuizFeedback,
  type TrainingMetrics,
  type PhaseConfig,
} from '@/lib/dojo/training-session';

type Stage = 'active' | 'phase-complete' | 'session-complete' | 'unleashed';

const THEME_TITLES = {
  flame: { form: 'FLAME BREATHING: 9th FORM', master: 'Rengoku: Esoteric Art' },
  water: { form: 'WATER BREATHING: 9th FORM', master: 'Tomioka: Supreme Form' },
  sun: { form: 'SUN BREATHING: 9th FORM', master: 'Tanjiro: Sun Halo Dragon' },
} as const;

export default function TrainingArena() {
  const { theme } = useTheme();
  const { addXP, updatePlayer, syncFromServer } = usePlayer();
  const {
    questions: trainingQuestions,
    phases: trainingPhases,
    loading: questionsLoading,
    error: questionsError,
  } = useTrainingQuestions();

  const totalPhases = trainingPhases.length;
  const totalQuestions = trainingQuestions.length || totalPhases * QUESTIONS_PER_PHASE;

  // ── Session tracking ───────────────────────────────────────────
  const sessionIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  // ── Stage machine ──────────────────────────────────────────────
  const [stage, setStage] = useState<Stage>('active');
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [qIdxInPhase, setQIdxInPhase] = useState(0);

  // ── Per-phase tracking ─────────────────────────────────────────
  const [phaseCorrects, setPhaseCorrects] = useState<number[]>([0, 0, 0]);
  const [phaseXP, setPhaseXP] = useState<number[]>([0, 0, 0]);

  // ── Session state ─────────────────────────────────────────────
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<QuizFeedback>(null);
  const [metrics, setMetrics] = useState<TrainingMetrics>(createInitialSession().metrics);
  const [logs, setLogs] = useState(createInitialSession().logs);
  const [sliderOffset, setSliderOffset] = useState(0.5);
  const [awakeningActive, setAwakeningActive] = useState(false);

  // ── Derived ────────────────────────────────────────────────────
  const currentPhase = trainingPhases[phaseIdx];
  const globalQIdx = currentPhase?.questionIndices[qIdxInPhase] ?? 0;
  const currentQuestion =
    stage === 'active' && trainingQuestions.length > 0
      ? trainingQuestions[globalQIdx] ?? null
      : null;

  const totalCorrects = phaseCorrects.reduce((a, b) => a + b, 0);
  const totalXPEarned = phaseXP.reduce((a, b) => a + b, 0);
  const sessionPassed = totalQuestions > 0 && totalCorrects >= Math.ceil(totalQuestions * 0.5);

  const titles = THEME_TITLES[theme as keyof typeof THEME_TITLES] ?? THEME_TITLES.flame;

  // ── Create backend session on mount ───────────────────────────
  useEffect(() => {
    let cancelled = false;
    trainingApi.createSession()
      .then((res) => {
        if (!cancelled) {
          sessionIdRef.current = res.data.data.sessionId;
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error('Could not open a training session. Refresh before answering.');
        }
      });
    return () => { cancelled = true; };
  }, []);

  // ── Helpers ────────────────────────────────────────────────────
  const addLog = useCallback(
    (entry: Parameters<typeof createLogEntry>[0]) => {
      setLogs((prev) => [createLogEntry(entry), ...prev]);
    },
    []
  );

  const triggerFeedback = useCallback((f: QuizFeedback) => {
    setFeedback(f);
    const ms = f === 'success' ? 800 : 500;
    window.setTimeout(() => setFeedback(null), ms);
  }, []);

  // ── Submit answer ──────────────────────────────────────────────
  const handleSubmit = async () => {
    if (submittingRef.current || !selectedId || !currentQuestion || !currentPhase || stage !== 'active') return;
    if (!sessionIdRef.current) {
      toast.error('Training session is not connected. Refresh and try again.');
      return;
    }

    submittingRef.current = true;
    const phase = currentPhase;
    let isCorrect = false;
    try {
      const res = await trainingApi.submitAnswer(sessionIdRef.current, {
        phaseNum:   phase.phaseNum,
        questionId: String(currentQuestion.id),
        selectedId,
      });
      isCorrect = res.data.data.isCorrect;
    } catch (err: unknown) {
      const response = (err as { response?: { data?: { message?: string; errors?: string[] } } })?.response?.data;
      const detail = response?.errors?.find((item) => item.includes(' '));
      toast.error(detail || response?.message || 'Could not record that technique.');
      submittingRef.current = false;
      return;
    }

    if (isCorrect) {
      const { metrics: delta, log } = getCorrectAnswerFeedback(currentQuestion, phase);
      setMetrics((prev) => updateMetrics(prev, delta));
      addLog(log);
      setPhaseCorrects((prev) => {
        const next = [...prev];
        next[phaseIdx] += 1;
        return next;
      });
      triggerFeedback('success');
    } else {
      const { metrics: delta, log } = getIncorrectAnswerFeedback(currentQuestion, phase);
      setMetrics((prev) => updateMetrics(prev, delta));
      addLog(log);
      triggerFeedback('error');
    }

    setSelectedId(null);
    submittingRef.current = false;

    // ── LAST QUESTION LOGIC ──
    if (qIdxInPhase === QUESTIONS_PER_PHASE - 1) {
      const newCorrectCount = phaseCorrects[phaseIdx] + (isCorrect ? 1 : 0);
      const xpEarned = calcPhaseXP(phase, newCorrectCount);

      setTimeout(() => { addXP(xpEarned); }, 0);

      const log = getPhaseCompleteLog(phase, newCorrectCount, xpEarned);
      addLog(log);

      setPhaseXP((prev) => {
        const next = [...prev];
        next[phaseIdx] = xpEarned;
        return next;
      });

      setStage('phase-complete');
      return;
    }

    setQIdxInPhase((i) => i + 1);
  };

  const handleSkip = () => {
    if (!currentQuestion || stage !== 'active') return;
    addLog(getSkipFeedback(currentQuestion));
    setSelectedId(null);

    if (qIdxInPhase < QUESTIONS_PER_PHASE - 1) {
      setQIdxInPhase((i) => i + 1);
    } else {
      const xpEarned = calcPhaseXP(currentPhase, phaseCorrects[phaseIdx]);
      addLog(getPhaseCompleteLog(currentPhase, phaseCorrects[phaseIdx], xpEarned));
      setPhaseXP((px) => { const n = [...px]; n[phaseIdx] = xpEarned; return n; });
      if (xpEarned > 0) addXP(xpEarned);
      window.setTimeout(() => setStage('phase-complete'), 200);
    }
  };

  // ── Advance to next phase ──────────────────────────────────────
  const handleAdvancePhase = () => {
    if (phaseIdx < totalPhases - 1) {
      setPhaseIdx((i) => i + 1);
      setQIdxInPhase(0);
      setStage('active');
    } else {
      setStage('session-complete');

      // Complete session in backend and sync updated player
      if (sessionIdRef.current) {
        trainingApi.completeSession(sessionIdRef.current, {
          precision: metrics.precision,
          hr:        metrics.hr,
          spirit:    metrics.spirit,
        })
          .then((res) => {
            const updated = res.data?.data?.updatedPlayer;
            if (updated) {
              updatePlayer({
                level:            updated.level,
                xp:               updated.xp,
                xpInLevel:        updated.xpInLevel,
                xpToNextLevel:    updated.xpToNextLevel,
                rank:             updated.rank,
                rankNumeric:      updated.rankNumeric,
                breathingMastery: updated.breathingMastery,
                concentration:    updated.concentration,
                vitalityLevel:    updated.vitalityLevel,
              });
            }
          })
          .catch(() => {
            syncFromServer();
          });
      }
    }
  };

  // ── Unleash ────────────────────────────────────────────────────
  const handleUnleash = () => {
    if (sessionPassed) {
      addLog({
        title: 'Ninth Form Manifested',
        meta: 'MASTERY ACHIEVED — SPIRIT SURGE',
        xp: 'Recorded with this session',
        type: 'success',
      });
      setMetrics({ precision: 100, hr: 100, spirit: 100 });
      setAwakeningActive(true);
      window.setTimeout(() => {
        setAwakeningActive(false);
        handleReset();
      }, 3200);
    } else {
      toast.error(`${Math.ceil(totalQuestions * 0.5)} correct answers needed — earned ${totalCorrects}/${totalQuestions}`, { duration: 3000 });
      handleReset();
    }
  };

  const handleReset = () => {
    // Create a new session when resetting
    trainingApi.createSession()
      .then((res) => { sessionIdRef.current = res.data.data.sessionId; })
      .catch(() => { sessionIdRef.current = null; });

    const initial = createInitialSession();
    setStage('active');
    setPhaseIdx(0);
    setQIdxInPhase(0);
    setPhaseCorrects([0, 0, 0]);
    setPhaseXP([0, 0, 0]);
    setSelectedId(null);
    setFeedback(null);
    setMetrics(initial.metrics);
    setLogs(initial.logs);
    setSliderOffset(0.5);
  };

  // ── Phase dots ─────────────────────────────────────────────────
  const totalDots = totalQuestions;
  const answeredSoFar = phaseIdx * QUESTIONS_PER_PHASE + qIdxInPhase;

  const { grade, color: gradeColor } = getSessionGrade(totalCorrects, totalQuestions);

  if (questionsLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-margin-desktop">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-label-sm text-on-surface-variant uppercase tracking-widest text-[10px]">
            Loading training techniques…
          </p>
        </div>
      </div>
    );
  }

  if (questionsError || trainingQuestions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-margin-desktop">
        <div className="glass-panel p-8 border-l-4 border-error max-w-lg">
          <p className="font-label-sm text-error uppercase tracking-widest text-[10px] mb-2">
            Could not start training
          </p>
          <p className="text-on-surface-variant text-sm">
            {questionsError ?? 'No training questions in the database. Run `python seed.py` in the backend.'}
          </p>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <ParticleCanvas />

      {/* Awakening overlay */}
      {awakeningActive && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--surge-color) 0%, rgba(0,0,0,0.97) 100%)' }}
        >
          <div className="text-center">
            <h2 className="font-display-xl text-[72px] text-white tracking-[0.4em] uppercase mb-4 drop-shadow-[0_0_30px_var(--primary-color)]">
              Mastery Achieved
            </h2>
            <p className="font-label-sm text-2xl uppercase tracking-[0.8em] text-primary">
              Ninth Form Unleashed
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col p-margin-desktop gap-gutter">

        {/* ── Header ────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-2">
          <div className="space-y-3">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="bg-secondary-container text-on-secondary-container px-3 py-1 font-label-sm text-[10px] tracking-widest uppercase">
                Breathing Mastery
              </span>
              {/* Phase progress dots */}
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  {Array.from({ length: totalDots }).map((_, idx) => {
                    const done = stage !== 'active' ? idx < answeredSoFar + 1 : idx < answeredSoFar;
                    const current = stage === 'active' && idx === answeredSoFar;
                    return (
                      <div
                        key={idx}
                        className={`w-2.5 h-2.5 rounded-full transition-all ${done
                            ? 'bg-primary shadow-[0_0_8px_var(--primary-color)]'
                            : current
                              ? 'bg-primary animate-pulse scale-125'
                              : 'bg-surface-container-highest border border-white/20'
                          }`}
                      />
                    );
                  })}
                </div>
                <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest ml-1">
                  {currentPhase.label}
                </span>
              </div>
            </div>
            <h1 className="font-display-xl text-2xl md:text-3xl text-white uppercase tracking-widest">
              {titles.form}
            </h1>
            <p className="font-label-sm text-[11px] text-primary/70 uppercase tracking-[0.3em]">
              {titles.master}
            </p>
          </div>

          <div className="flex gap-4 items-end">
            <div className="text-right">
              <p className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest">Session XP</p>
              <p className="font-headline-lg text-2xl text-primary">+{totalXPEarned}</p>
            </div>
            <div className="text-right">
              <p className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest">Correct</p>
              <p className="font-headline-lg text-2xl text-white">{totalCorrects}/{totalQuestions}</p>
            </div>
          </div>
        </div>

        {/* ── Main content ──────────────────────────────────────── */}
        <div className="flex flex-col lg:flex-row gap-gutter items-start">

          {/* Left column — quiz / phase card / session card */}
          <div className="flex-1 flex flex-col gap-gutter min-w-0">
            {stage === 'active' && (
              <TrainingQuiz
                question={currentQuestion}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                onSubmit={handleSubmit}
                onSkip={handleSkip}
                feedback={feedback}
                phaseLabel={currentPhase.label}
                qNum={qIdxInPhase + 1}
                qTotal={QUESTIONS_PER_PHASE}
                xpPerCorrect={currentPhase.xpPerCorrect}
              />
            )}

            {stage === 'phase-complete' && (
              <PhaseCompleteCard
                phase={currentPhase}
                correct={phaseCorrects[phaseIdx]}
                xpEarned={phaseXP[phaseIdx]}
                isLastPhase={phaseIdx === totalPhases - 1}
                onAdvance={handleAdvancePhase}
              />
            )}

            {stage === 'session-complete' && (
              <SessionCompleteCard
                phaseResults={trainingPhases.map((p, i) => ({
                  phase: p,
                  correct: phaseCorrects[i],
                  xp: phaseXP[i],
                }))}
                totalCorrects={totalCorrects}
                totalQuestions={totalQuestions}
                totalXP={totalXPEarned}
                grade={grade}
                gradeColor={gradeColor}
                sessionPassed={sessionPassed}
                onUnleash={handleUnleash}
                onReset={handleReset}
              />
            )}

            {/* Breath timing slider (always visible during active + phase-complete) */}
            {stage !== 'session-complete' && stage !== 'unleashed' && (
              <TrainingSlider offset={sliderOffset} setOffset={setSliderOffset} />
            )}
          </div>

          {/* Right column — metrics + log */}
          {(stage === 'active' || stage === 'phase-complete') && (
            <div className="w-full lg:w-80 flex flex-col gap-gutter flex-shrink-0">
              <TrainingMetricsPanel metrics={metrics} />
              <TrainingLog logs={logs} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Phase Complete Card ──────────────────────────────────────────
function PhaseCompleteCard({
  phase,
  correct,
  xpEarned,
  isLastPhase,
  onAdvance,
}: {
  phase: PhaseConfig;
  correct: number;
  xpEarned: number;
  isLastPhase: boolean;
  onAdvance: () => void;
}) {
  const isPerfect = correct === QUESTIONS_PER_PHASE;

  return (
    <div className="glass-panel p-10 relative overflow-hidden flex flex-col border-l-4 border-primary">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <span className="material-symbols-outlined text-[140px] text-primary">
          {isPerfect ? 'star' : 'check_circle'}
        </span>
      </div>

      <div className="mb-2 relative z-10">
        <span className="font-label-sm text-[10px] text-primary/70 uppercase tracking-[0.25em]">
          {phase.label}
        </span>
      </div>

      <h2 className="font-headline-lg text-3xl text-white mb-2 relative z-10">
        {isPerfect ? 'Perfect Execution!' : `${phase.name} Complete`}
      </h2>

      <p className="text-on-surface-variant leading-relaxed max-w-lg mb-8 relative z-10">
        {isPerfect
          ? `Flawless form — ${phase.name} phase mastered. Your spirit aligns with the technique.`
          : `${correct}/${QUESTIONS_PER_PHASE} techniques perfected. Continue refining your form in the next phase.`}
      </p>

      <div className="flex items-center gap-6 mb-10 relative z-10">
        <div className="flex flex-col">
          <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">Phase Score</span>
          <span className="font-headline-lg text-2xl text-white">{correct}/{QUESTIONS_PER_PHASE}</span>
        </div>
        <div className="w-px h-10 bg-outline-variant/30" />
        <div className="flex flex-col">
          <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">XP Earned</span>
          <span className="font-headline-lg text-2xl text-primary">+{xpEarned}</span>
        </div>
        {isPerfect && (
          <>
            <div className="w-px h-10 bg-outline-variant/30" />
            <div className="flex flex-col">
              <span className="font-label-sm text-[9px] text-primary/70 uppercase tracking-widest">Bonus</span>
              <span className="font-headline-lg text-2xl text-primary">Included</span>
            </div>
          </>
        )}
      </div>

      <button
        onClick={onAdvance}
        className="shimmer-btn w-full md:w-auto px-12 py-4 bg-primary text-on-primary font-headline-lg text-sm tracking-widest uppercase transition-all active:scale-95 hover:brightness-110 relative z-10"
      >
        {isLastPhase ? 'Complete Training →' : `Advance to next phase →`}
      </button>
    </div>
  );
}

// ── Session Complete Card ────────────────────────────────────────
function SessionCompleteCard({
  phaseResults,
  totalCorrects,
  totalQuestions,
  totalXP,
  grade,
  gradeColor,
  sessionPassed,
  onUnleash,
  onReset,
}: {
  phaseResults: { phase: PhaseConfig; correct: number; xp: number }[];
  totalCorrects: number;
  totalQuestions: number;
  totalXP: number;
  grade: string;
  gradeColor: string;
  sessionPassed: boolean;
  onUnleash: () => void;
  onReset: () => void;
}) {
  return (
    <div className="glass-panel p-10 relative overflow-hidden flex flex-col border-l-4 border-primary">
      <div className="absolute top-0 right-0 p-6 opacity-8">
        <span className="material-symbols-outlined text-[160px] text-primary/10">military_tech</span>
      </div>

      <div className="flex items-center gap-6 mb-6 relative z-10">
        <div className={`w-20 h-20 border-2 border-primary/40 flex items-center justify-center bg-primary/10 ${gradeColor}`}>
          <span className={`font-display-xl text-5xl font-black ${gradeColor}`}>{grade}</span>
        </div>
        <div>
          <p className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest mb-1">Session Complete</p>
          <h2 className="font-headline-lg text-3xl text-white">
            {sessionPassed ? 'Trial Passed' : 'Trial Incomplete'}
          </h2>
          <p className="font-label-sm text-[10px] text-primary/70 uppercase tracking-widest mt-1">
            {totalCorrects}/{totalQuestions} Techniques Perfected
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8 relative z-10">
        {phaseResults.map(({ phase, correct, xp }) => (
          <div key={phase.phaseNum} className="bg-surface-container-high/40 border border-outline-variant/20 p-4 rounded-lg">
            <p className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest mb-2">{phase.name}</p>
            <p className="font-headline-lg text-xl text-white">{correct}/{QUESTIONS_PER_PHASE}</p>
            <p className="font-label-sm text-[9px] text-primary">+{xp} XP</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 mb-8 relative z-10">
        <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">Total XP Earned</span>
        <span className="font-headline-lg text-2xl text-primary">+{totalXP}</span>
        {sessionPassed && (
          <span className="font-label-sm text-[9px] text-primary/70 border border-primary/30 px-2 py-0.5 uppercase tracking-widest">
            +500 UNLEASH BONUS READY
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-4 relative z-10">
        {sessionPassed ? (
          <button
            onClick={onUnleash}
            className="shimmer-btn flex-1 py-4 bg-primary text-on-primary font-headline-lg text-sm tracking-widest uppercase transition-all active:scale-95 outer-glow hover:brightness-110"
          >
            ⚡ Unleash Ninth Form
          </button>
        ) : (
          <button
            onClick={onReset}
            className="shimmer-btn flex-1 py-4 bg-primary text-on-primary font-headline-lg text-sm tracking-widest uppercase transition-all active:scale-95"
          >
            Retry Training
          </button>
        )}
        <button
          onClick={onReset}
          className="px-8 py-4 border border-primary/40 text-primary font-headline-lg text-sm tracking-widest uppercase hover:bg-primary/10 transition-all active:scale-95"
        >
          New Session
        </button>
      </div>
    </div>
  );
}
