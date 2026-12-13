'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { TRAINING_MODULES } from '@/lib/dojo/dojo-catalog';
import { QUESTIONS_PER_PHASE, TRAINING_PHASES } from '@/lib/dojo/training-session';
import { usePlayer } from '@/components/providers/player-provider';

/** A perfect drill pays this much. It matches the per-answer rates the server records. */
const DRILL_XP = TRAINING_PHASES.reduce(
  (sum, phase) => sum + phase.xpPerCorrect * QUESTIONS_PER_PHASE,
  0,
);

/**
 * Minimum player level to access each module.
 * Breathing unlocks first (level 1), then Sword (level 2), then Focus (level 3).
 * API integration: // const { data: moduleLocks } = useGetModuleLockRequirements();
 */
const MODULE_MIN_LEVEL: Record<string, number> = {
  breathing: 1,
  sword: 2,
  focus: 3,
};

const colorStyles = {
  primary: {
    badge: 'text-primary',
    button: 'bg-surface-container-high border-primary/30 text-primary hover:bg-primary hover:text-on-primary',
    xpBadge: 'bg-primary/10 border-primary/30 text-primary',
  },
  secondary: {
    badge: 'text-secondary',
    button: 'bg-surface-container-high border-secondary/30 text-secondary hover:bg-secondary hover:text-on-secondary',
    xpBadge: 'bg-secondary/10 border-secondary/30 text-secondary',
  },
  tertiary: {
    badge: 'text-tertiary',
    button: 'bg-surface-container-high border-tertiary/30 text-tertiary hover:bg-tertiary hover:text-on-tertiary',
    xpBadge: 'bg-tertiary/10 border-tertiary/30 text-tertiary',
  },
} as const;

export default function TrainingModules() {
  const { player } = usePlayer();

  const handleLockToast = (moduleId: string, minLevel: number) => {
    toast.error(
      `"${TRAINING_MODULES.find(m => m.id === moduleId)?.title}" requires Level ${minLevel} — you are Lv.${player.level}`,
      { duration: 3000 }
    );
  };

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-[0.3em] border-l-2 border-primary pl-4">
          Primary Disciplines
        </h3>
        <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest">
          Your Level: <span className="text-primary">{player.level}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {TRAINING_MODULES.map((module) => {
          const styles = colorStyles[module.color];
          const minLevel = MODULE_MIN_LEVEL[module.id] ?? 1;
          const xpReward = DRILL_XP;
          const isLocked = player.level < minLevel;

          return (
            <div
              key={module.id}
              className={`glass-panel bg-surface-container-lowest/40 border border-outline-variant/20 rounded-xl overflow-hidden group flex flex-col primary-glow transition-all duration-500 ${
                isLocked
                  ? 'opacity-60 grayscale hover:grayscale-0 hover:opacity-90'
                  : 'hover:border-primary/50'
              }`}
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={module.image}
                  alt={module.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

                {/* Module type badge */}
                <div className="absolute top-4 right-4 bg-primary/20 backdrop-blur-md px-3 py-1 rounded-full border border-primary/40">
                  <span className={`font-label-sm text-[10px] ${styles.badge} font-bold`}>{module.type}</span>
                </div>

                {/* XP reward badge */}
                <div className={`absolute top-4 left-4 px-2 py-1 rounded-full border backdrop-blur-md ${styles.xpBadge}`}>
                  <span className="font-label-sm text-[9px] font-bold uppercase tracking-wider">
                    up to +{xpReward} XP
                  </span>
                </div>

                {/* Lock overlay */}
                {isLocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px]">
                    <span className="material-symbols-outlined text-4xl text-on-surface-variant/60 mb-2">lock</span>
                    <span className="font-label-sm text-[10px] text-white/70 uppercase tracking-widest">
                      Reach Level {minLevel}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-headline-lg text-xl text-on-surface uppercase tracking-tight">
                      {module.title}
                    </h4>
                    <span className={`font-label-sm text-[8px] uppercase tracking-widest border px-2 py-0.5 ${isLocked ? 'text-on-surface-variant/50 border-outline-variant/30' : 'text-primary/70 border-primary/20'}`}>
                      Lv.{minLevel}+
                    </span>
                  </div>
                  <p className="font-body-md text-sm text-on-surface-variant mb-6 line-clamp-2">
                    {module.description}
                  </p>
                </div>

                {isLocked ? (
                  <button
                    onClick={() => handleLockToast(module.id, minLevel)}
                    className="shimmer-btn relative overflow-hidden w-full py-4 border font-headline-lg text-xs uppercase tracking-widest transition-all active:scale-95 text-center bg-surface-container-high border-outline-variant/30 text-on-surface-variant cursor-not-allowed"
                  >
                    LOCKED — LV. {minLevel} REQUIRED
                  </button>
                ) : (
                  <Link
                    href={module.href}
                    className={`shimmer-btn relative overflow-hidden w-full py-4 border font-headline-lg text-xs uppercase tracking-widest transition-all active:scale-95 text-center block ${styles.button}`}
                  >
                    {module.buttonText}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
