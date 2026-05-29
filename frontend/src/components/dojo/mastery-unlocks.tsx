'use client';

import { usePlayer } from '@/components/providers/player-provider';
import { MASTERY_UNLOCKS } from '@/lib/dojo/dojo-catalog';

export default function MasteryUnlocks() {
  const { player } = usePlayer();

  // Gate each mastery by player.level.
  // API integration: player.level comes from PlayerProvider (localStorage → API later).
  const items = MASTERY_UNLOCKS.map((item) => ({
    ...item,
    unlocked: player.level >= item.requiredRank,
  }));

  return (
    <section id="mastery-unlocks">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-[0.3em] border-l-2 border-secondary pl-4">
          Mastery Unlock Preview
        </h3>
        <div className="flex items-center gap-4">
          <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest">
            Your Level: <span className="text-secondary">{player.level}</span>
          </span>
          <div className="flex gap-2">
            <span className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" />
            <span className="w-2 h-2 rounded-full bg-primary/20" />
            <span className="w-2 h-2 rounded-full bg-primary/10" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter">
        {items.map((item) => (
          <div
            key={item.id}
            className={`bg-surface-container-lowest/40 border border-outline-variant/30 rounded-xl p-6 relative group transition-all ${
              item.unlocked
                ? 'grayscale-0 opacity-100 hover:border-primary/60'
                : 'grayscale opacity-50 hover:grayscale-0 hover:opacity-80 cursor-not-allowed'
            }`}
          >
            <div className="absolute inset-0 border border-primary/20 rounded-xl group-hover:border-primary/60 transition-colors" />

            {/* Lock overlay for locked items */}
            {!item.unlocked && (
              <div className="absolute top-3 right-3 z-10">
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant/60">lock</span>
              </div>
            )}

            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center border border-outline-variant shadow-[0_0_20px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_25px_var(--glow-color)]">
                <span
                  className={`material-symbols-outlined text-3xl ${
                    item.unlocked ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                  }`}
                >
                  {item.icon}
                </span>
              </div>
              <div>
                <h5 className="font-headline-lg text-sm text-on-surface uppercase mb-1">{item.name}</h5>
                {item.unlocked ? (
                  <span className="font-label-sm text-[10px] text-primary flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">check_circle</span>
                    Unlocked
                  </span>
                ) : (
                  <span className="font-label-sm text-[10px] text-on-surface-variant group-hover:text-primary transition-colors">
                    Requires Lv. {item.requiredRank}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
