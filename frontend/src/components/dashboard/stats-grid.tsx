'use client';

import { usePlayer } from '@/components/providers/player-provider';

export default function StatsGrid() {
  const { player } = usePlayer();

  return (
    <div className="grid grid-cols-2 gap-gutter">
      <div className="border border-outline-variant/30 bg-surface-container-lowest/40 backdrop-blur-3xl p-6 h-[200px] flex flex-col justify-between primary-glow">
        <div className="flex justify-between items-start">
          <span className="material-symbols-outlined text-secondary">local_fire_department</span>
          <span className="font-label-sm text-secondary tracking-widest uppercase">BREATHING MASTERY</span>
        </div>
        <div>
          <p className="font-label-sm text-on-surface-variant mb-2 tracking-widest uppercase text-[10px]">
            Current Form Progress — {player.breathingMastery}%
          </p>
          <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div
              className="h-full bg-secondary shadow-[0_0_8px_var(--glow-color)] transition-all duration-700"
              style={{ width: `${player.breathingMastery}%` }}
            />
          </div>
        </div>
      </div>
      <div className="border border-outline-variant/30 bg-surface-container-lowest/40 backdrop-blur-3xl p-6 h-[200px] flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <span className="material-symbols-outlined text-primary">waves</span>
          <span className="font-label-sm text-primary tracking-widest uppercase">CONCENTRATION</span>
        </div>
        <div>
          <p className="font-label-sm text-on-surface-variant mb-2 tracking-widest uppercase text-[10px]">
            Vitality Levels — {player.concentration}%
          </p>
          <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div
              className="h-full bg-primary shadow-[0_0_8px_var(--glow-color)] transition-all duration-700"
              style={{ width: `${player.concentration}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
