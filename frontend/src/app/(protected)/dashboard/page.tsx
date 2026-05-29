import HeroCard from '@/components/dashboard/hero-card';
import StatsGrid from '@/components/dashboard/stats-grid';
import PersonalStats from '@/components/dashboard/personal-stats';

export default function DashboardPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
      <div className="col-span-1 lg:col-span-8 space-y-gutter">
        <HeroCard />
        <StatsGrid />
      </div>
      <div className="col-span-1 lg:col-span-4">
        <PersonalStats />
      </div>
    </div>
  );
}