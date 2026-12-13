'use client';

import { usePathname, useRouter } from 'next/navigation';
import { usePlayer } from '@/components/providers/player-provider';

export default function SoulSync() {
  const pathname = usePathname();
  const router = useRouter();
  const { player } = usePlayer();

  // API integration: player.xp and player.xpToNextLevel come from PlayerProvider
  // which is backed by localStorage now and an API call later.
  const intoLevel = player.xpInLevel ?? 0;
  const needed = player.xpToNextLevel || 1;
  const progress = player.level >= 10 ? 100 : Math.min(100, Math.round((intoLevel / needed) * 100));

  const handleViewSkillTree = () => {
    if (pathname === '/dojo') {
      document.getElementById('mastery-unlocks')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    router.push('/dojo#mastery-unlocks');
  };

  return (
    <div className="glass-panel bg-surface-container-lowest/40 border border-secondary/30 rounded-xl p-8 h-full flex flex-col justify-between relative overflow-hidden primary-glow transition-all duration-500">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <span className="material-symbols-outlined text-7xl text-secondary">flare</span>
      </div>
      <div className="relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h3 className="font-headline-lg text-xl text-on-surface font-black uppercase tracking-tight">Soul Sync</h3>
            <p className="font-label-sm text-xs text-on-surface-variant">Progression to Mastery — Lv. {player.level}</p>
          </div>
          <div className="text-right">
            <span className="font-headline-lg text-2xl text-secondary">{progress}%</span>
          </div>
        </div>
        <div className="h-4 w-full bg-surface-container-highest rounded-sm p-0.5 border border-outline-variant/30 overflow-hidden">
          <div
            className="h-full bg-secondary segment-bar transition-all duration-700"
            style={{ width: `${progress}%`, color: '#131314' }}
          />
        </div>
        <div className="flex justify-between mt-3">
          <span className="font-label-sm text-[10px] text-on-surface-variant uppercase">
            This rank: {intoLevel.toLocaleString()} XP
          </span>
          <span className="font-label-sm text-[10px] text-on-surface-variant uppercase">
            Next: {player.xpToNextLevel.toLocaleString()}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={handleViewSkillTree}
        className="w-full mt-6 py-3 bg-secondary text-on-secondary font-headline-lg text-sm uppercase tracking-widest font-black rounded-lg hover:brightness-110 active:scale-95 transition-all shadow-[0_0_15px_var(--glow-color)]"
      >
        View Skill Tree
      </button>
    </div>
  );
}
