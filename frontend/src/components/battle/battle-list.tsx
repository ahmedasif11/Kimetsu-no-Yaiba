'use client';

import BattleCard from '@/components/battle/battle-card';
import StatusBar from '@/components/battle/status-bar';
import { useBattles } from '@/lib/battle/use-battles';

export default function BattleList() {
  const { battles, loading, error, usingFallback, reload } = useBattles();

  return (
    <>
      {loading && (
        <div className="col-span-full py-16 text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-label-sm text-on-surface-variant uppercase tracking-widest text-[10px]">
            Loading trials…
          </p>
        </div>
      )}

      {!loading && error && (
        <div
          className={`col-span-full glass-panel p-8 border-l-4 mb-6 ${
            usingFallback ? 'border-yellow-500/60' : 'border-error'
          }`}
        >
          <p
            className={`font-label-sm uppercase tracking-widest text-[10px] mb-2 ${
              usingFallback ? 'text-yellow-500' : 'text-error'
            }`}
          >
            {usingFallback ? 'Offline / Unseeded Database' : 'Connection Error'}
          </p>
          <p className="text-on-surface-variant text-sm mb-4">{error}</p>
          {!usingFallback && (
            <button
              type="button"
              onClick={() => reload()}
              className="font-label-sm text-[10px] uppercase tracking-widest text-primary hover:underline"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {!loading &&
        battles.length === 0 &&
        !error && (
          <div className="col-span-full glass-panel p-8 text-center border-l-4 border-outline-variant">
            <p className="font-label-sm text-on-surface-variant uppercase tracking-widest text-[10px]">
              No battles available
            </p>
          </div>
        )}

      {!loading &&
        battles.map((battle) => (
          <BattleCard key={battle.id} battle={battle} />
        ))}

      <div className="col-span-full">
        <StatusBar />
      </div>
    </>
  );
}
