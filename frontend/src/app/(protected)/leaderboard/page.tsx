import TopThree from '@/components/leaderboard/top-three';
import RankingTable from '@/components/leaderboard/ranking-table';
import CountdownTimer from '@/components/leaderboard/countdown-timer';
import RankBanner from '@/components/leaderboard/rank-banner';
import PromotionOverlay from '@/components/leaderboard/promotion-overlay';

export default function LeaderboardPage() {
  return (
    <>
      <PromotionOverlay />
      <div className="bg-pattern transition-all duration-500 min-h-screen">
        {/* Header & Countdown */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6 relative z-10">
          <div>
            <p className="font-label-sm text-primary mb-2 tracking-widest uppercase">Global Standings</p>
            <h2 className="font-headline-lg text-display-xl uppercase text-on-surface leading-none">Hall of Pillars</h2>
          </div>
          <div className="bg-surface-container-high/60 backdrop-blur-md p-4 border border-outline-variant/30 flex items-center gap-6">
            <div className="text-right">
              <p className="font-label-sm text-on-surface-variant uppercase text-[10px]">Season Ends In</p>
              <CountdownTimer />
            </div>
            <div className="w-12 h-12 bg-secondary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary-container">timer</span>
            </div>
          </div>
        </div>

        <TopThree />
        <RankingTable />
      </div>
      <RankBanner />
    </>
  );
}