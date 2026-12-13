'use client';

import { useRouter } from 'next/navigation';
import { usePlayer } from '@/components/providers/player-provider';

export default function HeroCard() {
  const router = useRouter();
  const { player } = usePlayer();
  const style = player.breathingStyle || 'flame';

  return (
    <div className="relative min-h-[280px] border border-outline-variant/30 bg-surface-container-lowest/40 backdrop-blur-3xl overflow-hidden p-8 flex flex-col justify-end group shadow-primary/10 transition-all duration-500">
      <div className="scanline" />
      <div className="relative z-10">
        <span className="inline-block px-3 py-1 bg-primary text-on-primary font-label-sm text-[10px] mb-4 tracking-widest uppercase">
          {style} breathing
        </span>
        <h3 className="font-headline-lg text-headline-lg text-white mb-2 tracking-[0.1em] uppercase">
          {player.slayerName || 'Slayer'}
        </h3>
        <p className="font-body-md text-on-surface-variant max-w-xl">
          {player.rank} · level {player.level} · {player.xp.toLocaleString()} XP.
          Drill a form in the dojo, then prove it on a boss. Experience comes from the answers the server records.
        </p>
        <div className="flex flex-wrap gap-4 mt-6">
          <button
            onClick={() => router.push('/dojo')}
            className="bg-primary text-on-primary px-8 py-3 font-label-sm tracking-[0.2em] shimmer-btn relative overflow-hidden transition-all active:scale-95 uppercase"
          >
            Open the dojo
          </button>
          <button
            onClick={() => router.push('/battle')}
            className="border border-on-surface-variant text-on-surface-variant px-8 py-3 font-label-sm tracking-[0.2em] hover:bg-white/10 transition-all active:scale-95 uppercase"
          >
            Choose a boss
          </button>
        </div>
      </div>
    </div>
  );
}
