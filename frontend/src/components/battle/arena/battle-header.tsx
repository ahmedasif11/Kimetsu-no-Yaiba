'use client';

import type { BossConfig } from '@/lib/battle/battle-engine';

export default function BattleHeader({
  bossConfig,
  bossHP,
  bossPhaseNum,
  dangerLabel,
}: {
  bossConfig: BossConfig;
  bossHP: number;
  bossPhaseNum: 1 | 2 | 3;
  dangerLabel: string;
}) {
  const totalSegments = 16;
  const activeSegments = Math.ceil((bossHP / 100) * totalSegments);

  const hpColor =
    bossHP > 60 ? 'bg-primary shadow-[0_0_8px_var(--glow-color)]' :
    bossHP > 30 ? 'bg-secondary' :
    'bg-error animate-pulse';

  return (
    <div className="space-y-3">
      {/* Danger banner */}
      <div className="flex justify-center">
        <div className="bg-error/20 border-y border-error/40 backdrop-blur-md px-10 flex items-center gap-3 py-1">
          <span className="material-symbols-outlined text-error text-[11px]">warning</span>
          <span className="font-label-sm text-error tracking-[0.4em] font-black uppercase text-[9px] animate-pulse">
            DANGER: LETHAL ENTITY DETECTED — {dangerLabel}
          </span>
          <span className="material-symbols-outlined text-error text-[11px]">warning</span>
        </div>
      </div>

      {/* Boss HUD */}
      <div className="w-full max-w-3xl mx-auto">
        <div className="flex justify-between items-end mb-1.5">
          <div className="flex flex-col">
            <span className="font-headline-lg text-primary uppercase italic tracking-widest text-xl leading-tight">
              {bossConfig.name}
            </span>
            <span className="text-on-surface-variant font-label-sm tracking-widest uppercase text-[8px]">
              {bossConfig.title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Phase indicator */}
            {bossConfig.maxPhases > 1 && (
              <div className="flex items-center gap-1.5">
                {Array.from({ length: bossConfig.maxPhases }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full transition-all duration-500 ${
                      i + 1 <= bossPhaseNum
                        ? 'bg-error shadow-[0_0_6px_rgba(255,80,80,0.8)]'
                        : 'bg-outline/30'
                    }`}
                  />
                ))}
                <span className="font-label-sm text-[8px] text-error/80 uppercase tracking-widest ml-1">
                  Phase {bossPhaseNum}/{bossConfig.maxPhases}
                </span>
              </div>
            )}
            <span className="font-label-sm text-primary text-[10px] border border-primary/30 px-2 py-0.5 bg-primary/5">
              {Math.round(bossHP)}% HP
            </span>
          </div>
        </div>

        {/* HP bar — segmented */}
        <div className="h-3 w-full bg-surface-container border border-outline-variant/30 flex gap-0.5 p-0.5">
          {Array.from({ length: totalSegments }).map((_, i) => (
            <div
              key={i}
              className={`h-full flex-1 transition-all duration-300 ${i < activeSegments ? hpColor : 'bg-primary/10'}`}
              style={{ opacity: i < activeSegments ? 1 : 0.2 }}
            />
          ))}
        </div>

        {/* Sub-labels */}
        <div className="flex justify-between mt-0.5">
          <span className="font-label-sm text-[7px] text-error/60 uppercase tracking-widest">
            {bossHP <= 0 ? 'DEFEATED' : bossHP <= 30 ? 'CRITICAL — FINISH NOW' : bossHP <= 60 ? 'WOUNDED' : 'FULL POWER'}
          </span>
          <span className="font-label-sm text-[7px] text-on-surface-variant/50 uppercase tracking-widest">
            {dangerLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
