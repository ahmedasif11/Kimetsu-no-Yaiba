'use client';

/**
 * BREATH TIMING SYNCHRONIZATION SLIDER
 * ─────────────────────────────────────────────────────────────────
 * Drag the cursor to the center (sync point) to achieve optimal
 * breathing rhythm. Sync quality = how close offset is to 0.5.
 *
 * API integration (uncomment when backend is ready):
 *   // const { mutate: reportSyncQuality } = useReportBreathSync(sessionId);
 *   // useEffect(() => { reportSyncQuality({ quality: syncQuality }); }, [syncQuality]);
 */

import { useRef, useEffect, useState, useCallback } from 'react';

function calcSyncQuality(offset: number): number {
  // 0.5 → 100%, extremes (0.1 or 0.9) → 0%
  return Math.max(0, Math.min(100, Math.round((1 - Math.abs(offset - 0.5) / 0.4) * 100)));
}

export default function TrainingSlider({
  offset,
  setOffset,
}: {
  offset: number;
  setOffset: (v: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [recentBonus, setRecentBonus] = useState(false);
  const prevQualityRef = useRef(calcSyncQuality(offset));

  const syncQuality = calcSyncQuality(offset);
  const sliderPercent = offset * 100;

  const syncLabel =
    syncQuality >= 90 ? 'PERFECT SYNC' :
    syncQuality >= 70 ? 'GOOD SYNC' :
    syncQuality >= 40 ? 'DRIFTING' :
    'CRITICAL DRIFT';

  const syncColor =
    syncQuality >= 90 ? 'text-primary' :
    syncQuality >= 70 ? 'text-secondary' :
    syncQuality >= 40 ? 'text-tertiary' :
    'text-error';

  const fillColor =
    syncQuality >= 90 ? 'bg-primary shadow-[0_0_12px_var(--glow-color)]' :
    syncQuality >= 70 ? 'bg-secondary' :
    syncQuality >= 40 ? 'bg-tertiary' :
    'bg-error';

  // Show "Sync Achieved" bonus flash when crossing ≥90%
  useEffect(() => {
    if (prevQualityRef.current < 90 && syncQuality >= 90) {
      setRecentBonus(true);
      window.setTimeout(() => setRecentBonus(false), 1800);
    }
    prevQualityRef.current = syncQuality;
  }, [syncQuality]);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const pct = Math.min(0.9, Math.max(0.1, (clientX - rect.left) / rect.width));
      setOffset(parseFloat(pct.toFixed(2)));
    },
    [setOffset]
  );

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => updateFromClientX(e.clientX);
    const onUp = () => setIsDragging(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDragging, updateFromClientX]);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  // Breathing cycle duration based on offset distance from center
  const cycleSecs = (4 + Math.abs(offset - 0.5) * 8).toFixed(1);

  return (
    <div className="glass-panel p-6 border border-outline-variant/20">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-label-sm text-[10px] tracking-widest text-on-surface-variant uppercase">
          Breath Timing Synchronization
        </h3>
        <div className="flex items-center gap-3">
          {recentBonus && (
            <span className="font-label-sm text-[9px] text-primary uppercase tracking-widest animate-pulse">
              ✓ Sync Achieved
            </span>
          )}
          <span className={`font-label-sm text-[10px] font-bold uppercase tracking-widest ${syncColor}`}>
            {syncLabel}
          </span>
        </div>
      </div>

      {/* Sync quality bar */}
      <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden mb-5">
        <div
          className={`h-full rounded-full transition-all duration-300 ${fillColor}`}
          style={{ width: `${syncQuality}%` }}
        />
      </div>

      {/* Slider track */}
      <div
        ref={trackRef}
        className="relative h-14 w-full bg-surface-container-highest flex items-center px-2 overflow-hidden touch-none rounded-sm"
        style={{ cursor: isDragging ? 'grabbing' : 'default' }}
      >
        {/* Scanline effect */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_12px,rgba(255,255,255,0.02)_12px,rgba(255,255,255,0.02)_13px)]" />

        {/* Sync center line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 z-0 flex flex-col items-center justify-center gap-0.5 overflow-hidden pointer-events-none">
          <div className="w-px flex-1 bg-gradient-to-b from-transparent via-primary/40 to-transparent" />
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 -top-0 z-10 pointer-events-none">
          <span className="font-label-sm text-[6px] text-primary/50 uppercase tracking-widest block text-center pt-1">sync</span>
        </div>

        {/* Labels */}
        <span className="absolute left-3 font-label-sm text-[8px] text-on-surface-variant/50 uppercase tracking-widest pointer-events-none">
          Inhale
        </span>
        <span className="absolute right-3 font-label-sm text-[8px] text-on-surface-variant/50 uppercase tracking-widest pointer-events-none">
          Exhale
        </span>

        {/* Draggable thumb */}
        <div
          onPointerDown={startDrag}
          className={`absolute h-10 w-14 backdrop-blur-md border cursor-grab active:cursor-grabbing transition-colors duration-200 flex items-center justify-center select-none z-20 ${
            syncQuality >= 90
              ? 'bg-primary/20 border-primary shadow-[0_0_16px_var(--glow-color)]'
              : 'bg-surface-container-high/80 border-primary/40'
          }`}
          style={{ left: `calc(${sliderPercent}% - 28px)` }}
          role="slider"
          aria-valuemin={0.1}
          aria-valuemax={0.9}
          aria-valuenow={offset}
          aria-label="Breath timing offset"
        >
          <div className={`w-0.5 h-5 ${syncQuality >= 90 ? 'bg-primary' : 'bg-primary/60'}`} />
        </div>
      </div>

      {/* Footer stats */}
      <div className="flex justify-between items-center mt-3">
        <div className="flex items-center gap-4">
          <div>
            <p className="font-label-sm text-[7px] text-on-surface-variant uppercase tracking-widest">Offset</p>
            <p className="font-label-sm text-[10px] text-on-surface">{offset.toFixed(2)}s</p>
          </div>
          <div>
            <p className="font-label-sm text-[7px] text-on-surface-variant uppercase tracking-widest">Cycle</p>
            <p className="font-label-sm text-[10px] text-on-surface">{cycleSecs}s</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-label-sm text-[7px] text-on-surface-variant uppercase tracking-widest">Sync Quality</p>
          <p className={`font-headline-lg text-[14px] font-black ${syncColor}`}>{syncQuality}%</p>
        </div>
      </div>
    </div>
  );
}
