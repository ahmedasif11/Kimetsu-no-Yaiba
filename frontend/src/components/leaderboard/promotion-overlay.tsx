'use client';

import { useEffect, useRef, useState } from 'react';

export default function PromotionOverlay() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<'initial' | 'match'>('initial');
  const progressRef = useRef<HTMLDivElement>(null);
  const overlayInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClimb = () => {
      setActive(true);
      setPhase('initial');
      // Reset progress width
      if (progressRef.current) {
        progressRef.current.style.width = '0';
      }
      // Small delay to ensure DOM update
      setTimeout(() => {
        if (progressRef.current) {
          progressRef.current.style.transition = 'width 2s ease-in-out';
          progressRef.current.style.width = '100%';
        }
      }, 100);

      // After 2.1 seconds, switch to match phase
      const timer1 = setTimeout(() => {
        setPhase('match');
        // After 1.5 seconds, close overlay
        const timer2 = setTimeout(() => {
          setActive(false);
          setPhase('initial');
          if (progressRef.current) {
            progressRef.current.style.width = '0';
          }
        }, 1500);
        return () => clearTimeout(timer2);
      }, 2100);
      return () => clearTimeout(timer1);
    };

    window.addEventListener('climbRanks', handleClimb);
    return () => window.removeEventListener('climbRanks', handleClimb);
  }, []);

  if (!active) return null;

  return (
    <div className="promotion-overlay active fixed inset-0 z-[100] flex flex-col items-center justify-center">
      <div
        ref={overlayInnerRef}
        className="max-w-xl text-center space-y-8 p-12 bg-surface-container-highest/40 border border-primary/20 backdrop-blur-2xl"
      >
        {phase === 'initial' && (
          <>
            <h2 className="font-display-xl text-4xl text-primary uppercase tracking-[0.4em] animate-pulse">
              Entering Promotion Trial
            </h2>
            <div className="h-1 w-full bg-surface-container-high overflow-hidden">
              <div ref={progressRef} className="h-full bg-primary w-0 transition-all duration-1000" />
            </div>
            <p className="font-label-sm text-on-surface-variant tracking-widest uppercase">
              Connecting to Battle Arena Central...
            </p>
          </>
        )}
        {phase === 'match' && (
          <>
            <span className="material-symbols-outlined text-primary text-6xl animate-ping">swords</span>
            <h2 className="font-display-xl text-4xl text-primary uppercase tracking-[0.4em]">Match Found</h2>
            <p className="font-label-sm text-white tracking-[0.2em] uppercase">Prepare for combat, Slayer.</p>
          </>
        )}
      </div>
    </div>
  );
}