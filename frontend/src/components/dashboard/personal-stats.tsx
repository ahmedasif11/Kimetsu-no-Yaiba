'use client';

import { usePlayer } from '@/components/providers/player-provider';

export default function PersonalStats() {
  const { player } = usePlayer();

  return (
    <div className="border border-outline-variant/30 bg-surface-container-lowest/40 backdrop-blur-3xl p-8 primary-glow">
      <h4 className="font-label-sm text-primary mb-8 tracking-[0.2em] uppercase border-b border-primary/20 pb-2">PERSONAL_STATISTICS</h4>
      <div className="space-y-8">
        <div className="flex justify-between items-center group">
          <span className="text-on-surface-variant font-label-sm tracking-widest uppercase text-[11px] group-hover:text-primary transition-colors">
            DEMONS SLAIN
          </span>
          <span className="font-headline-lg text-[24px] text-white tracking-widest">{player.demonsSlain.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center group">
          <span className="text-on-surface-variant font-label-sm tracking-widest uppercase text-[11px] group-hover:text-primary transition-colors">
            DUELS WON
          </span>
          <span className="font-headline-lg text-[24px] text-white tracking-widest">{player.duelsWon.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center group">
          <span className="text-on-surface-variant font-label-sm tracking-widest uppercase text-[11px] group-hover:text-primary transition-colors">
            MISSIONS CLEARED
          </span>
          <span className="font-headline-lg text-[24px] text-white tracking-widest">{player.missionsCleared.toLocaleString()}</span>
        </div>
      </div>
      <div className="mt-10 pt-10 border-t border-outline-variant/20">
        <h4 className="font-label-sm text-secondary mb-6 tracking-widest uppercase text-[10px]">LEGENDARY FEAT</h4>
        <div className="p-5 bg-secondary/10 border-l-4 border-secondary flex gap-4 gold-pulse transition-all hover:bg-secondary/20">
          <span className="material-symbols-outlined text-secondary">workspace_premium</span>
          <div>
            <p className="font-label-sm text-white tracking-widest uppercase">{player.legendaryFeat.title}</p>
            <p className="text-[10px] text-on-surface-variant uppercase mt-1 tracking-widest">{player.legendaryFeat.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
