'use client';

import type { TrainingQuestion } from '@/lib/types/dojo';
import type { QuizFeedback } from '@/lib/dojo/training-session';

function feedbackClass(feedback: QuizFeedback): string {
  if (feedback === 'success') return 'spirit-surge-anim';
  if (feedback === 'error') return 'aura-break-anim concentration-break';
  return '';
}

export default function TrainingQuiz({
  question,
  selectedId,
  setSelectedId,
  onSubmit,
  onSkip,
  feedback,
  phaseLabel,
  qNum,
  qTotal,
  xpPerCorrect,
}: {
  question: TrainingQuestion | null;
  selectedId: string | null;
  setSelectedId: (id: string) => void;
  onSubmit: () => void;
  onSkip: () => void;
  feedback: QuizFeedback;
  phaseLabel: string;
  qNum: number;
  qTotal: number;
  xpPerCorrect: number;
}) {
  return (
    <div
      id="quiz-card"
      className={`glass-panel p-8 md:p-10 relative overflow-hidden flex flex-col border-l-4 border-primary transition-all duration-300 ${feedbackClass(feedback)}`}
    >
      {/* Background icon */}
      <div className="absolute top-0 right-0 p-4 opacity-[0.06] pointer-events-none">
        <span className="material-symbols-outlined text-[140px] text-primary">local_fire_department</span>
      </div>

      {/* Phase + question counter */}
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <span className="font-label-sm text-[9px] text-primary/70 uppercase tracking-[0.25em]">
            {phaseLabel}
          </span>
          <span className="w-px h-4 bg-outline-variant/30" />
          <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">
            Question {qNum} of {qTotal}
          </span>
        </div>
        <span className="font-label-sm text-[9px] text-primary border border-primary/30 px-2 py-0.5 uppercase tracking-widest">
          +{xpPerCorrect} XP
        </span>
      </div>

      {question ? (
        <>
          {/* Question text */}
          <div className="mb-8 relative z-10">
            <h2 className="font-headline-lg text-xl md:text-2xl text-white mb-3 leading-snug">
              {question.title}
            </h2>
            <p className="text-on-surface-variant leading-relaxed max-w-2xl text-sm md:text-base">
              {question.text}
            </p>
            {question.lesson ? (
              <p className="mt-3 text-secondary/90 text-sm leading-relaxed max-w-2xl">
                Study note — {question.lesson}
              </p>
            ) : null}
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 relative z-10">
            {question.options.map((opt) => {
              const isSelected = selectedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedId(opt.id)}
                  className={`group relative p-5 bg-surface-container-low border text-left transition-all hover:bg-primary/10 hover:border-primary/60 active:scale-[0.98] rounded-sm ${
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-[inset_0_0_20px_rgba(255,84,74,0.08)]'
                      : 'border-outline-variant/30'
                  }`}
                >
                  <span
                    className={`absolute left-0 top-0 w-1 h-full bg-primary transition-all duration-200 rounded-l-sm ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                  />
                  <span className="font-label-sm text-primary text-[9px] mb-1.5 block uppercase tracking-wider">
                    Option {opt.id.toUpperCase()}
                  </span>
                  <span className={`text-sm md:text-base font-medium transition-colors ${isSelected ? 'text-white' : 'text-on-surface'}`}>
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="mt-8 flex gap-4 relative z-10">
            <button
              type="button"
              onClick={onSubmit}
              disabled={!selectedId}
              className="shimmer-btn flex-grow bg-primary text-on-primary py-4 font-headline-lg text-sm tracking-widest uppercase transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110"
            >
              Submit Technique
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="px-8 border border-primary/40 text-primary font-headline-lg text-sm tracking-widest uppercase hover:bg-primary/10 transition-all active:scale-95"
            >
              Skip
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-8 relative z-10">
          <span className="material-symbols-outlined text-4xl text-primary mb-3 animate-spin" style={{ animationDuration: '2s' }}>
            autorenew
          </span>
          <p className="font-label-sm text-on-surface-variant text-[11px] uppercase tracking-widest">
            Processing…
          </p>
        </div>
      )}
    </div>
  );
}
