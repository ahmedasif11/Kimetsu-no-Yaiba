import { Suspense } from 'react';
import BattleArena from '@/components/battle/arena/battle-arena';

export default function BattleArenaPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-primary font-label-sm tracking-widest uppercase animate-pulse">Loading Arena…</p>
      </div>
    }>
      <BattleArena />
    </Suspense>
  );
}
