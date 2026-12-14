'use client';

import type { QuizScenario } from '@/lib/types/battle';

export type QuizVerdict = { id: number; isCorrect: boolean; revealName: string } | null;

export default function CombatQuiz({
  scene,
  onChoice,
  isTransitioning,
  verdict,
}: {
  scene: QuizScenario;
  onChoice: (optionId: number) => void;
  isTransitioning: boolean;
  verdict: QuizVerdict;
}) {
  const handleClick = (optionId: number) => {
    if (isTransitioning || verdict) return;
    onChoice(optionId);
  };

  return (
    <div className="bg-surface/90 backdrop-blur-2xl border-2 border-primary w-full max-w-2xl shadow-[0_0_40px_rgba(0,0,0,0.9)] relative group overflow-hidden">
      <div className="bg-error/15 border-b border-error/30 px-5 py-2 flex items-center gap-2">
        <span className="material-symbols-outlined text-error text-[14px] animate-pulse">crisis_alert</span>
        <span className="font-label-sm text-error text-[9px] uppercase tracking-[0.3em] font-black">
          {scene.bossAction}
        </span>
      </div>

      <div className="p-4 md:p-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-label-sm text-on-surface-variant text-[9px] uppercase border border-outline-variant/30 px-2 py-0.5">
            Technique Analysis
          </span>
          <span className="font-label-sm text-[8px] text-primary/60 uppercase tracking-widest">
            Select the correct counter-form
          </span>
        </div>

        <h3 className="font-headline-lg text-on-surface text-center uppercase tracking-tight text-sm md:text-base relative z-10 mb-3 px-2 leading-relaxed">
          {scene.question}
        </h3>

        {scene.lesson ? (
          <p className="mb-4 text-center text-[11px] leading-relaxed text-secondary/90 px-3">
            Study note — {scene.lesson}
          </p>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 relative z-10">
          {scene.options.map((opt) => {
            const isSelected = verdict?.id === opt.id;
            const showMark = Boolean(verdict) && isSelected;
            const isCorrectFeedback = showMark && verdict!.isCorrect;

            let borderClass = 'border-outline-variant/30 hover:border-primary hover:bg-primary/10';
            if (showMark) {
              borderClass = isCorrectFeedback
                ? 'border-primary bg-primary/20 shadow-[0_0_15px_var(--glow-color)]'
                : 'border-error bg-error/10';
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleClick(opt.id)}
                disabled={isTransitioning || Boolean(verdict)}
                aria-pressed={showMark}
                className={`group relative flex flex-col items-start p-3 border transition-all duration-200 active:scale-[0.98] disabled:cursor-default ${borderClass}`}
              >
                <span className="font-label-sm text-on-surface-variant mb-0.5 uppercase text-[8px]">
                  {opt.form}
                </span>
                <span className="font-headline-lg text-on-surface font-bold uppercase text-[11px] md:text-[13px] group-hover:text-primary transition-colors">
                  {opt.name}
                </span>
                {showMark && (
                  <span
                    className={`material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[18px] ${
                      isCorrectFeedback ? 'text-primary' : 'text-error'
                    }`}
                  >
                    {isCorrectFeedback ? 'check_circle' : 'cancel'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {verdict && !verdict.isCorrect && verdict.revealName ? (
          <p className="mt-3 text-center font-label-sm text-[10px] uppercase tracking-widest text-secondary">
            The form was {verdict.revealName}
          </p>
        ) : null}
      </div>
    </div>
  );
}
