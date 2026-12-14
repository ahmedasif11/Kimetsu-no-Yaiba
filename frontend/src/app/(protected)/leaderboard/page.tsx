import TopThree from '@/components/leaderboard/top-three';
import RankingTable from '@/components/leaderboard/ranking-table';
import RankBanner from '@/components/leaderboard/rank-banner';

export default function LeaderboardPage() {
  return (
    <>
      <div className="bg-pattern transition-all duration-500 min-h-screen">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6 relative z-10">
          <div>
            <p className="font-label-sm text-primary mb-2 tracking-widest uppercase">Global Standings</p>
            <h2 className="font-headline-lg text-display-xl uppercase text-on-surface leading-none">Hall of Pillars</h2>
            <p className="font-body-md text-on-surface-variant mt-3 max-w-xl">
              Ranks follow experience the server has saved. There is no separate season clock.
            </p>
          </div>
        </div>

        <TopThree />
        <RankingTable />
      </div>
      <RankBanner />
    </>
  );
}