'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LAST_BATTLE_KEY, type LastBattle } from '@/lib/battle/last-result';

export default function RewardCards() {
  const [result, setResult] = useState<LastBattle | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_BATTLE_KEY);
      setResult(raw ? JSON.parse(raw) as LastBattle : null);
    } catch {
      setResult(null);
    }
    setReady(true);
  }, []);

  if (!ready) {
    return <p className="font-label-sm text-on-surface-variant uppercase tracking-widest">Reading the record…</p>;
  }

  if (!result) {
    return (
      <div className="max-w-lg text-center space-y-4">
        <p className="font-body-md text-on-surface-variant">
          This page opens after the server records a win. There is no hunt stored in this browser.
        </p>
        <Link href="/battle" className="inline-block font-label-sm uppercase tracking-widest text-primary">
          Back to the battle list
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter max-w-6xl w-full">
      <div className="bg-surface-container-lowest/60 backdrop-blur-xl border border-outline-variant p-8 flex flex-col items-center text-center">
        <h4 className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-2">Experience recorded</h4>
        <p className="font-headline-lg text-headline-lg text-on-surface font-black">+{result.xpEarned.toLocaleString()} XP</p>
        <p className="font-label-sm text-[10px] mt-4 text-on-surface-variant tracking-widest uppercase">From stored hits</p>
      </div>
      <div className="bg-surface-container-lowest/80 backdrop-blur-xl border-2 border-primary p-8 flex flex-col items-center text-center">
        <h4 className="font-label-sm text-label-sm text-primary uppercase mb-2 tracking-widest">Rank now</h4>
        <p className="font-headline-lg text-headline-lg text-on-surface font-black uppercase tracking-tighter">{result.rank}</p>
        <p className="font-label-sm text-[10px] text-on-surface-variant mt-4 uppercase tracking-widest">Level {result.level}</p>
      </div>
      <div className="bg-surface-container-lowest/60 backdrop-blur-xl border border-outline-variant p-8 flex flex-col items-center text-center">
        <h4 className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-2">Boss</h4>
        <p className="font-headline-lg text-headline-lg text-on-surface font-black uppercase">{result.bossName}</p>
        <p className="font-label-sm text-[10px] mt-4 text-on-surface-variant tracking-widest uppercase">Cleared on the record</p>
      </div>
    </div>
  );
}
