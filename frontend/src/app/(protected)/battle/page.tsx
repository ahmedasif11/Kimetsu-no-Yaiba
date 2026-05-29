import BattleList from '@/components/battle/battle-list';

export default function BattlePage() {
  return (
    <div className="px-4 md:px-margin-desktop py-6 md:py-12 max-w-[1400px] mx-auto w-full flex-1">
      <header className="mb-12 relative">
        <div className="inline-block px-4 py-1 bg-primary/10 border-l-4 border-primary mb-4">
          <span className="font-label-sm text-label-sm text-primary uppercase tracking-[0.3em]">
            Operational Area: Mt. Sagiri
          </span>
        </div>
        <h1 className="font-display-xl text-display-xl text-on-surface uppercase tracking-tighter leading-none mb-6">
          TRIAL SELECT
        </h1>
        <p className="font-body-md text-on-surface-variant max-w-2xl text-lg italic opacity-80 border-l border-white/20 pl-6">
          &quot;The moon hangs high, a silent witness to the blood shed in the shadows.
          Your blade must be swifter than the darkness that consumes the weak.&quot;
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <BattleList />
      </div>
    </div>
  );
}
