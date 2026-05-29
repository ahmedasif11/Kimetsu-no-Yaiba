'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { usePlayer } from '@/components/providers/player-provider';
import type { Battle } from '@/lib/types/battle';

export default function BattleCard({ battle }: { battle: Battle }) {
  const router = useRouter();
  const { player } = usePlayer();

  const isLocked = player.level < battle.requiredLevel;
  const threatStars = '●'.repeat(battle.threatLevel) + '○'.repeat(5 - battle.threatLevel);

  const handleDeploy = () => {
    if (isLocked) {
      toast.error(
        `"${battle.name}" requires Level ${battle.requiredLevel} — you are Lv.${player.level}`,
        { duration: 3000 }
      );
      return;
    }
    toast.success(`Deploying to: ${battle.name}`, { description: 'Preparing battle arena…' });
    // Pass battle ID via URL so the arena knows which boss to load
    // API integration: // navigate(`/battle/arena?id=${battle.id}`) after validating session
    setTimeout(() => router.push(`/battle/arena?id=${battle.id}`), 300);
  };

  return (
    <div
      className={`glass-panel group relative overflow-hidden transition-all duration-500 ${
        !isLocked
          ? 'hover:scale-[1.02] border-primary/30 shadow-xl cursor-pointer'
          : 'opacity-60 grayscale hover:grayscale-0 border-white/5'
      }`}
      onClick={!isLocked ? handleDeploy : undefined}
    >
      {!isLocked && <div className="scanline" />}

      <div className="h-48 overflow-hidden relative">
        <img
          src={battle.image}
          alt={battle.name}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            !isLocked ? 'grayscale group-hover:grayscale-0' : ''
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />

        {!isLocked ? (
          <span className="absolute top-4 right-4 bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-500/30">
            UNLOCKED
          </span>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/50 backdrop-blur-[2px]">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/60 mb-2">lock</span>
            <span className="font-label-sm text-[10px] text-white/70 uppercase tracking-widest">
              Reach Level {battle.requiredLevel}
            </span>
          </div>
        )}
      </div>

      <div className="p-6">
        <h2 className={`font-headline-lg-mobile text-xl text-on-surface mb-1 uppercase tracking-wider ${isLocked ? 'opacity-50' : ''}`}>
          {battle.name}
        </h2>
        <p className={`font-label-sm text-[10px] ${isLocked ? 'text-on-surface-variant opacity-50' : 'text-primary'} uppercase mb-4 tracking-widest`}>
          {battle.description}
        </p>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant font-label-sm tracking-widest uppercase">Threat</span>
            <span className="text-primary font-bold tracking-widest">{threatStars}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant font-label-sm tracking-widest uppercase">Boss</span>
            <span className="text-on-surface font-label-sm uppercase">
              {battle.bossName} <span className="text-on-surface-variant text-[8px]">— {battle.bossTitle}</span>
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant font-label-sm tracking-widest uppercase">Victory XP</span>
            <span className="text-on-surface font-mono">{battle.xpYield.toLocaleString()} XP</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant font-label-sm tracking-widest uppercase">Required Lv.</span>
            <span className={battle.requiredLevel > player.level ? 'text-error font-label-sm text-[10px]' : 'text-primary font-label-sm text-[10px]'}>
              {battle.requiredLevel}
            </span>
          </div>
        </div>

        <button
          disabled={isLocked}
          onClick={(e) => { e.stopPropagation(); handleDeploy(); }}
          className={`w-full py-3 font-black uppercase tracking-tighter shimmer-btn relative overflow-hidden transition-transform active:scale-95 shadow-lg ${
            isLocked
              ? 'bg-surface-variant text-on-surface-variant cursor-not-allowed opacity-60'
              : 'bg-primary text-on-primary hover:brightness-110'
          }`}
        >
          {isLocked ? `LOCKED — LV.${battle.requiredLevel} REQUIRED` : battle.buttonText}
        </button>
      </div>
    </div>
  );
}
