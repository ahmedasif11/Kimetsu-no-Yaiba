'use client';

export default function UnleashButton({
  onUnleash,
  quizCompleted,
  canVictoryUnleash,
  passThreshold,
}: {
  onUnleash: () => void;
  quizCompleted: boolean;
  canVictoryUnleash: boolean;
  passThreshold: number;
}) {
  if (!quizCompleted) {
    return (
      <div className="glass-panel p-6 border-primary border flex items-center justify-center opacity-50 cursor-not-allowed transition-all">
        <div className="text-center">
          <p className="font-label-sm text-secondary-container text-[10px] tracking-widest mb-1 uppercase">
            Ultimate Release
          </p>
          <p className="font-headline-lg text-lg text-white font-black uppercase">Unleash Ninth Form</p>
        </div>
      </div>
    );
  }

  if (canVictoryUnleash) {
    return (
      <button
        type="button"
        onClick={onUnleash}
        className="glass-panel p-6 border-primary border flex items-center justify-center pulse-legendary cursor-pointer hover:bg-primary/10 transition-all active:scale-95 group w-full"
      >
        <div className="text-center">
          <p className="font-label-sm text-secondary-container text-[10px] tracking-widest mb-1 uppercase">
            Ultimate Release
          </p>
          <p className="font-headline-lg text-lg text-white font-black uppercase">Unleash Ninth Form</p>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onUnleash}
      className="glass-panel p-6 border-outline-variant/40 border flex items-center justify-center cursor-pointer hover:bg-surface-container-high/50 transition-all active:scale-95 w-full"
    >
      <div className="text-center">
        <p className="font-label-sm text-on-surface-variant text-[10px] tracking-widest mb-1 uppercase">
          Trial Incomplete
        </p>
        <p className="font-headline-lg text-lg text-white font-black uppercase">Retry Training</p>
        <p className="font-label-sm text-[9px] text-on-surface-variant mt-2 uppercase tracking-widest">
          Need {passThreshold}+ perfect techniques
        </p>
      </div>
    </button>
  );
}
