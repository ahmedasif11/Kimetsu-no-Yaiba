// src/components/victory/VictoryScreen.tsx
'use client';

import VictoryBackground from './victory-background';
import RewardCards from './reward-cards';
import ActionButtons from './action-buttons';

export default function VictoryScreen() {
  return (
    <>
      <VictoryBackground />
      <main className="relative z-10 flex flex-col w-full transition-all duration-500">
        <div className="flex-1 flex flex-col justify-center items-center px-margin-mobile md:px-margin-desktop py-12 gap-8">
          {/* Victory Banner */}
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