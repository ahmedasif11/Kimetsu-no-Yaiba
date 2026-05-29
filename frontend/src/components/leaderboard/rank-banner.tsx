'use client';

import { useQuery } from '@tanstack/react-query';
import { leaderboardApi } from '@/lib/api';
import { useAuth } from '@/components/providers/auth-provider';

export default function RankBanner() {
  const { user, isAuthenticated } = useAuth();

  const { data: myRankData } = useQuery({
    queryKey: ['leaderboard-me'],
    queryFn: async () => {
      const res = await leaderboardApi.getMyRank();
      return res.data?.data ?? null;
    },
    enabled: isAuthenticated,
    retry: 1,
  });

  const handleClimbRanks = () => {
    window.dispatchEvent(new CustomEvent('climbRanks'));
  };

  const rankNum    = myRankData?.rank ?? null;
  const xpNeeded  = myRankData?.xpToNextRank ?? null;
  const winRate    = myRankData?.winRate ?? null;
  const spirit     = myRankData?.spiritLevel ?? user?.spiritEnergy ?? null;
  const name       = user?.slayerName ?? 'Slayer';
  const rankLabel  = user?.rank ?? 'Demon Slayer';

  return (
    <div
      className="fixed bottom-0 left-0 right-0 xl:left-64 z-50 text-white py-4 px-margin-desktop backdrop-blur-md"
      style={{
        backgroundColor: 'var(--primary-color)',
        opacity: 0.95,
        boxShadow: '0 -4px 30px var(--glow-color)',
      }}
    >
      <div className="max-w-[1920px] mx-auto flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-8 flex-wrap">
          <div className="flex items-center gap-4">
            <span className="font-display-xl text-3xl font-black">
              {rankNum ? `#${rankNum.toLocaleString()}` : '—'}
            </span>
            <div className="h-8 w-px bg-white/30" />
            <div>
              <p className="font-headline-lg text-lg uppercase leading-tight">{name}</p>
              <p className="font-label-sm text-[10px] opacity-80 uppercase">{rankLabel}</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 pl-8 border-l border-white/20">
            {spirit !== null && (
              <div className="text-center">
                <p className="font-label-sm text-[10px] uppercase opacity-80">Spirit</p>
                <p className="font-headline-lg text-lg">{spirit}</p>
              </div>
            )}
            {winRate !== null && (
              <div className="text-center">
                <p className="font-label-sm text-[10px] uppercase opacity-80">Win Rate</p>
                <p className="font-headline-lg text-lg">{winRate}%</p>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {xpNeeded !== null && (
            <p className="hidden sm:block font-label-sm text-[10px] text-white/80 uppercase max-w-[140px] text-right">
              {xpNeeded.toLocaleString()} XP to next rank
            </p>
          )}
          <button
            onClick={handleClimbRanks}
            className="bg-white font-bold px-6 py-2 uppercase tracking-tighter hover:bg-opacity-90 transition-colors active:scale-95 pulse-animation"
            style={{ color: 'var(--primary-color)' }}
          >
            Climb Ranks
          </button>
        </div>
      </div>
    </div>
  );
}
