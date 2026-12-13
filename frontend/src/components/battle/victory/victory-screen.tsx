'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import VictoryBackground from './victory-background';
import RewardCards from './reward-cards';
import ActionButtons from './action-buttons';
import { LAST_BATTLE_KEY } from '@/lib/battle/last-result';

export default function VictoryScreen() {
  const [recordedWin, setRecordedWin] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setRecordedWin(Boolean(sessionStorage.getItem(LAST_BATTLE_KEY)));
    } catch {
      setRecordedWin(false);
    }
  }, []);

  if (recordedWin === null) {
    return (
      <p className="relative z-10 p-12 text-center font-label-sm text-on-surface-variant uppercase tracking-widest">
        Reading the record…
      </p>
    );
  }

  if (!recordedWin) {
    return (
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[60vh] px-8 text-center gap-6">
        <p className="font-body-md text-on-surface-variant max-w-lg">
          This page opens after the server records a win. There is no hunt stored in this browser.
        </p>
        <Link href="/battle" className="font-label-sm uppercase tracking-widest text-primary">
          Back to the battle list
        </Link>
      </main>
    );
  }

  return (
    <>
      <VictoryBackground />
      <main className="relative z-10 flex flex-col w-full transition-all duration-500">
        <div className="flex-1 flex flex-col justify-center items-center px-margin-mobile md:px-margin-desktop py-12 gap-8">
          <div className="text-center mb-12 animate-in fade-in zoom-in duration-700">
            <h3 className="font-label-sm text-label-sm text-secondary tracking-[0.5em] uppercase mb-2">
              Manifestation Complete
            </h3>
            <h2 className="font-display-xl text-display-xl text-primary drop-shadow-[0_0_15px_rgba(255,180,171,0.8)] uppercase">
              VICTORY MANIFESTED
            </h2>
            <div className="h-1 w-64 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto mt-4 shadow-[0_0_8px_var(--primary-color)]" />
          </div>

          <RewardCards />
          <ActionButtons />
        </div>
      </main>
    </>
  );
}
