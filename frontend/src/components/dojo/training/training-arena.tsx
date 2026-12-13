'use client';

/**
 * TRAINING ARENA
 * ─────────────────────────────────────────────────────────────────
 * Phase-based training session: 3 phases × 2 questions each.
 *
 * Stage machine:
 *   'active'          → answering questions in the current phase
 *   'phase-complete'  → inter-phase summary card
 *   'session-complete'→ the grade and XP the server saved
 *
 * Every answer, including a skip, is posted before the screen moves on.
 * Experience on the summary is the amount the server recorded.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import TrainingQuiz from './training-quiz';
import TrainingLog from './training-log';
import ParticleCanvas from './particle-canvas';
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
  type QuizFeedback,
  type PhaseConfig,
} from '@/lib/dojo/training-session';

const MODULE_COPY: Record<string, { badge: string; title: string; note: string }> = {
  breathing: {
    badge: 'Breathing drill',
    title: 'Breathing drill',
    note: 'A study note comes first. The server names the form after you answer.',
  },
  sword: {
    badge: 'Sword drill',
    title: 'Sword drill',
    note: 'A study note comes first. The server names the form after you answer.',
  },
  focus: {
    badge: 'Focus drill',
    title: 'Focus drill',
    note: 'A study note comes first. The server names the form after you answer.',
  },
};

type Stage = 'active' | 'phase-complete' | 'session-complete';

export default function TrainingArena() {
  const { updatePlayer, syncFromServer } = usePlayer();
  const searchParams = useSearchParams();
  const moduleId = searchParams.get('module') || 'breathing';
  const {
    questions: trainingQuestions,
    phases: trainingPhases,
    loading: questionsLoading,
    error: questionsError,
  } = useTrainingQuestions(moduleId);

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
  const [logs, setLogs] = useState(createInitialSession().logs);
  const [recorded, setRecorded] = useState<{ grade: string; totalXpEarned: number } | null>(null);

  // ── Derived ────────────────────────────────────────────────────
  const currentPhase = trainingPhases[phaseIdx];
  const globalQIdx = currentPhase?.questionIndices[qIdxInPhase] ?? 0;
  const currentQuestion =
    stage === 'active' && trainingQuestions.length > 0
      ? trainingQuestions[globalQIdx] ?? null
      : null;

  const totalCorrects = phaseCorrects.reduce((a, b) => a + b, 0);
  const totalXPEarned = phaseXP.reduce((a, b) => a + b, 0);
  const moduleCopy = MODULE_COPY[moduleId] ?? MODULE_COPY.breathing;

  // ── Create backend session on mount ───────────────────────────
  useEffect(() => {
    let cancelled = false;
    trainingApi.createSession(moduleId)
      .then((res) => {
        if (!cancelled) {
          sessionIdRef.current = res.data.data.sessionId;
        }
      })
      .catch(() => {
        if (!cancelled) {
          sessionIdRef.current = null;
          toast.error('Could not open a training session. Refresh before answering.');
        }
      });
    return () => { cancelled = true; };
  }, [moduleId]);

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
      toast.error('The dojo session is not ready. Is the API running?');
      return;
    }

    submittingRef.current = true;
    const phase = currentPhase;
    let isCorrect = false;
    let revealName = '';
    let xpEarned = 0;
    try {
      const res = await trainingApi.submitAnswer(sessionIdRef.current, {
        phaseNum: phase.phaseNum,
        questionId: String(currentQuestion.id),
        selectedId,
      });
      isCorrect = Boolean(res.data?.data?.isCorrect);
      revealName = res.data?.data?.reveal?.correctName ?? '';
      xpEarned = Number(res.data?.data?.xpEarned ?? 0);
    } catch (err: unknown) {
      const response = (err as { response?: { data?: { message?: string; errors?: string[] } } })?.response?.data;
      const detail = response?.errors?.find((item) => item.includes(' '));
      toast.error(detail || response?.message || 'That answer was not recorded.');
      submittingRef.current = false;
      return;
    }
    submittingRef.current = false;

    const phaseTotal = phaseXP[phaseIdx] + xpEarned;
    setPhaseXP((prev) => {
      const next = [...prev];
      next[phaseIdx] = phaseTotal;
      return next;
    });

    if (isCorrect) {
      const { log } = getCorrectAnswerFeedback(currentQuestion, phase);
      addLog({ ...log, xp: `+${xpEarned} XP` });
      setPhaseCorrects((prev) => {
        const next = [...prev];
        next[phaseIdx] += 1;
        return next;
      });
      triggerFeedback('success');
    } else {
      const { log } = getIncorrectAnswerFeedback(currentQuestion, phase);
      addLog({ ...log, xp: `+${xpEarned} XP` });
      if (revealName) {
        addLog({
          title: 'Form revealed',
          meta: revealName,
          xp: '0 XP',
          type: 'neutral',
        });
      }
      triggerFeedback('error');
    }

    setSelectedId(null);

    if (qIdxInPhase === QUESTIONS_PER_PHASE - 1) {
      const newCorrectCount = phaseCorrects[phaseIdx] + (isCorrect ? 1 : 0);
      addLog(getPhaseCompleteLog(phase, newCorrectCount, phaseTotal));
      setStage('phase-complete');
      return;
    }

    setQIdxInPhase((i) => i + 1);
  };

  const handleSkip = async () => {
    if (!currentQuestion || !currentPhase || stage !== 'active') return;
    if (!sessionIdRef.current) {
      toast.error('The dojo session is not ready. Is the API running?');
      return;
    }
    try {
      await trainingApi.submitAnswer(sessionIdRef.current, {
        phaseNum: currentPhase.phaseNum,
        questionId: String(currentQuestion.id),
        skipped: true,
      });
    } catch {
      toast.error('That skip was not recorded.');
      return;
    }
    addLog(getSkipFeedback(currentQuestion));
    setSelectedId(null);

    if (qIdxInPhase < QUESTIONS_PER_PHASE - 1) {
      setQIdxInPhase((i) => i + 1);
      return;
    }
    addLog(getPhaseCompleteLog(currentPhase, phaseCorrects[phaseIdx], phaseXP[phaseIdx]));
    setStage('phase-complete');
  };

  const applyPlayer = (updated: {
    level: number;
    xp: number;
    xpInLevel?: number;
    xpToNextLevel: number;
    rank: string;
    rankNumeric: number;
    breathingMastery: number;
    concentration: number;
    vitalityLevel: number;
  }) => {
    updatePlayer({
      level: updated.level,
      xp: updated.xp,
      xpInLevel: updated.xpInLevel ?? 0,
      xpToNextLevel: updated.xpToNextLevel,
      rank: updated.rank,
      rankNumeric: updated.rankNumeric,
      breathingMastery: updated.breathingMastery,
      concentration: updated.concentration,
      vitalityLevel: updated.vitalityLevel,
    });
  };

  const handleAdvancePhase = () => {
    if (phaseIdx < totalPhases - 1) {
      setPhaseIdx((i) => i + 1);
      setQIdxInPhase(0);
      setStage('active');
      return;
    }
    if (!sessionIdRef.current) {
      toast.error('This drill was not recorded.');
      return;
    }
    trainingApi.completeSession(sessionIdRef.current)
      .then((res) => {
        const data = res.data?.data;
        if (data?.updatedPlayer) applyPlayer(data.updatedPlayer);
        setRecorded({
          grade: data?.grade ?? '—',
          totalXpEarned: data?.totalXpEarned ?? totalXPEarned,
        });
        setStage('session-complete');
      })
      .catch(() => {
        toast.error('The drill could not be saved.');
        syncFromServer();
      });
  };

  const handleReset = () => {
    trainingApi.createSession(moduleId)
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
    setLogs(initial.logs);
    setRecorded(null);
  };

  // ── Phase dots ─────────────────────────────────────────────────
  const totalDots = totalQuestions;
  const answeredSoFar = phaseIdx * QUESTIONS_PER_PHASE + qIdxInPhase;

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

      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col p-margin-desktop gap-gutter">

        {/* ── Header ────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-2">
          <div className="space-y-3">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="bg-secondary-container text-on-secondary-container px-3 py-1 font-label-sm text-[10px] tracking-widest uppercase">
                {moduleCopy.badge}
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
              {moduleCopy.title}
            </h1>
            <p className="font-label-sm text-[11px] text-primary/70 uppercase tracking-[0.3em]">
              {moduleCopy.note}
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
                totalXP={recorded?.totalXpEarned ?? totalXPEarned}
                grade={recorded?.grade ?? '—'}
                onReset={handleReset}
              />
            )}
          </div>

          {(stage === 'active' || stage === 'phase-complete') && (
            <div className="w-full lg:w-80 flex flex-col gap-gutter flex-shrink-0">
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
          : `${correct}/${QUESTIONS_PER_PHASE} forms named. The XP above is what the server recorded for this phase.`}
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
  onReset,
}: {
  phaseResults: { phase: PhaseConfig; correct: number; xp: number }[];
  totalCorrects: number;
  totalQuestions: number;
  totalXP: number;
  grade: string;
  onReset: () => void;
}) {
  return (
    <div className="glass-panel p-10 relative overflow-hidden flex flex-col border-l-4 border-primary">
      <div className="absolute top-0 right-0 p-6 opacity-8">
        <span className="material-symbols-outlined text-[160px] text-primary/10">military_tech</span>
      </div>

      <div className="flex items-center gap-6 mb-6 relative z-10">
        <div className="w-20 h-20 border-2 border-primary/40 flex items-center justify-center bg-primary/10">
          <span className="font-display-xl text-5xl font-black text-primary">{grade}</span>
        </div>
        <div>
          <p className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest mb-1">Drill recorded</p>
          <h2 className="font-headline-lg text-3xl text-white">
            Grade {grade}
          </h2>
          <p className="font-label-sm text-[10px] text-primary/70 uppercase tracking-widest mt-1">
            {totalCorrects}/{totalQuestions} forms named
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
        <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">XP saved</span>
        <span className="font-headline-lg text-2xl text-primary">+{totalXP}</span>
      </div>

      <div className="flex flex-wrap gap-4 relative z-10">
        <Link
          href="/dojo"
          className="shimmer-btn flex-1 py-4 bg-primary text-on-primary font-headline-lg text-sm tracking-widest uppercase transition-all active:scale-95 text-center"
        >
          Back to the dojo
        </Link>
        <button
          onClick={onReset}
          className="px-8 py-4 border border-primary/40 text-primary font-headline-lg text-sm tracking-widest uppercase hover:bg-primary/10 transition-all active:scale-95"
        >
          Drill again
        </button>
      </div>
    </div>
  );
}
